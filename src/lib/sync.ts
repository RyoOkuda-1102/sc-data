// 記録の同期：サーバーを正本、ブラウザの保存を作業コピーにする
//   送信は記録が変わったとき（文章入力中は入力欄から離れたとき。ランダムで問題を移っただけのときは、次の送信まで待つ）と、ページを閉じるとき・タブを離れるとき
//   取得は開いたとき・画面に戻ったとき・通信が戻ったとき。送る前には取得しない（ずれていたらサーバーが 409 で断り、最新の記録を返す）
//   「同期しない」にしている間は、送信も取得もしない（合言葉と記録はこの端末に残る。戻したときに、間に変わった分も合わせる）
//   失敗しても自動で送り直さない。残った分は、次に記録が変わったとき・取得するときに一緒に送る
//   サーバーが進んでいたら、この端末の未送信分と問題ごとに合わせてから送る（合わせ方は lib/syncMerge.ts）
import { NOTEBOOK, SECTIONS } from './notebook';
import { isRecord, mergeRecords, same, type Records } from './syncMerge';

export const SYNC_EXTERNAL_EVENT = 'sc-sync-external';
export const SYNC_STATUS_EVENT = 'sc-sync-status';

const PREFIX = `${NOTEBOOK.storage}:`;
const SETTINGS_NAME = 'sync:settings';
const META_NAME = 'sync:meta';
const VERSION = 1;
// 同期APIはこのページ専用のものなので、URLはここに決め打ちする（設定画面では合言葉だけ入れる）
const API_URL = 'https://sc-data-sync.ryookuda-sc.workers.dev';

interface SyncSettings {
  passphrase: string;
  off?: boolean; // 「同期しない」にチェックが入っているか
}

interface SyncMeta {
  revision: number;
  dirty: boolean;
  updatedAt?: string;
  /** 前に合わせたときのサーバーの記録。どちらの端末が変えたかを見分けるのに使う */
  base?: Records;
}

interface ServerState {
  version: number;
  revision: number;
  records: Records;
  updatedAt?: string | null;
}

export interface SyncStatus {
  off: boolean; // 「同期しない」にしているか
  dirty: boolean;
  revision: number;
  message: string;
  lastSyncedAt?: string;
}

let status: SyncStatus = { off: false, dirty: false, revision: 0, message: '未設定' };
let initialized = false;
let lastFetchAt = 0;
let inFlight: Promise<void> | null = null;

const rawKey = (name: string) => `${PREFIX}${name}`;

function readJson<T>(name: string, fallback: T): T {
  try {
    return (JSON.parse(localStorage.getItem(rawKey(name)) ?? 'null') as T) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJson(name: string, value: unknown): void {
  try {
    localStorage.setItem(rawKey(name), JSON.stringify(value));
  } catch {
    /* 保存できなくても画面は動かす */
  }
}

/** 同期する保存名か（復習画面だけの一時的な記録・解説とヒントの開閉・設定は同期しない） */
export function isSyncedStorageName(name: string): boolean {
  if (name.startsWith('sync:') || name.startsWith('settings:')) return false;
  const [sectionId, field] = name.split(':');
  const section = SECTIONS.find((s) => s.id === sectionId);
  if (!section || !field) return false;
  if (section.kind === 'cards') return field === 'known';
  if (section.layout === 'instant') return ['answers', 'wrong', 'randomRun'].includes(field);
  return ['answers', 'graded'].includes(field);
}

function getSettings(): SyncSettings {
  const s = readJson<SyncSettings>(SETTINGS_NAME, { passphrase: '' });
  return { passphrase: s.passphrase ?? '', off: !!s.off };
}

/** 同期に使う合言葉。同期しないとき（まだ決めていない・「同期しない」にしている）は空 */
function activePassphrase(): string {
  const { passphrase, off } = getSettings();
  return off ? '' : passphrase;
}

export function getSyncSettingsForForm(): SyncSettings {
  return getSettings();
}

function getMeta(): SyncMeta {
  const m = readJson<SyncMeta>(META_NAME, { revision: 0, dirty: false });
  return { revision: typeof m.revision === 'number' ? m.revision : 0, dirty: !!m.dirty, updatedAt: m.updatedAt, base: isRecord(m.base) ? m.base : undefined };
}

function setMeta(meta: SyncMeta): void {
  writeJson(META_NAME, meta);
  updateStatus(status.message);
}

/** 状態を変えて画面に知らせる。同期しないときは、渡した状態の代わりにそのことを出す */
function updateStatus(message: string): void {
  const settings = getSettings();
  const meta = getMeta();
  status = {
    off: !!settings.off,
    dirty: meta.dirty,
    revision: meta.revision,
    message: settings.off ? '同期していない' : settings.passphrase ? message : '未設定',
    lastSyncedAt: meta.updatedAt,
  };
  dispatchEvent(new CustomEvent(SYNC_STATUS_EVENT));
}

export function getSyncStatus(): SyncStatus {
  return status;
}

let urgent = false; // その場で送りたい記録が残っているか

/** 同期する記録が変わったことを覚えて、その場で送る（文章入力中は入力欄から離れるまで待つ）。later なら覚えるだけで、次の送信（答えたとき・タブを離れるときなど）に一緒に送る */
export function markSyncDirty(later = false): void {
  const meta = getMeta();
  if (!meta.dirty) setMeta({ ...meta, dirty: true });
  updateStatus('未送信');
  if (later) return;
  urgent = true;
  queueSend();
}

let sendTimer: ReturnType<typeof setTimeout> | null = null;

/** 文章を入力中か（科目Bの解答欄。合言葉の欄は対象外） */
function isTextEditing(): boolean {
  const el = document.activeElement;
  if (!el) return false;
  if (el.tagName === 'TEXTAREA') return true;
  if (el.tagName === 'INPUT') {
    const t = (el as HTMLInputElement).type;
    return t === 'text' || t === 'search' || t === '';
  }
  return false;
}

/** 少しだけまとめてから送る（1回の操作で何度も保存されても送信は1回に寄せる） */
function queueSend(): void {
  if (sendTimer) clearTimeout(sendTimer);
  sendTimer = setTimeout(() => {
    sendTimer = null;
    if (isTextEditing()) return; // 入力欄から離れたときに送る
    void reconcileSync(true, false);
  }, 300);
}

function collectRecords(): Records {
  const records: Records = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key?.startsWith(PREFIX)) continue;
    const name = key.slice(PREFIX.length);
    if (!isSyncedStorageName(name)) continue;
    try {
      records[name] = JSON.parse(localStorage.getItem(key) ?? 'null');
    } catch {
      /* 読めない記録は送らない */
    }
  }
  return records;
}

/** ほかの端末で答えが消えた問題は、この端末の解説・ヒントの開閉も忘れる（開閉は同期しないので、解き直すときに開いたまま残るのを防ぐ）。変えた保存名を返す */
function forgetToggles(name: string, before: unknown, after: unknown): string[] {
  const [sectionId, field] = name.split(':');
  if (field !== 'answers' || !isRecord(before) || !isRecord(after)) return [];
  const removed = Object.keys(before).filter((id) => !Object.hasOwn(after, id));
  return [`${sectionId}:closed`, `${sectionId}:hint`].filter((toggle) => {
    const ids = readJson<Records>(toggle, {});
    if (!removed.some((id) => Object.hasOwn(ids, id))) return false;
    writeJson(toggle, Object.fromEntries(Object.entries(ids).filter(([id]) => !removed.includes(id))));
    return true;
  });
}

/** 記録を保存し直す。変わったものだけ書き、画面に知らせる */
function applyRecords(records: Records): void {
  const now = collectRecords();
  const changed: string[] = [];
  for (const [name, value] of Object.entries(records)) {
    if (!isSyncedStorageName(name) || (name in now && same(now[name], value))) continue;
    localStorage.setItem(rawKey(name), JSON.stringify(value));
    changed.push(name, ...forgetToggles(name, now[name], value));
  }
  if (changed.length) dispatchEvent(new CustomEvent(SYNC_EXTERNAL_EVENT, { detail: { names: changed } }));
}

function normalizeState(data: unknown): ServerState {
  const d = isRecord(data) ? data : {};
  return {
    version: typeof d.version === 'number' ? d.version : VERSION,
    revision: typeof d.revision === 'number' ? d.revision : 0,
    records: isRecord(d.records) ? d.records : {},
    updatedAt: typeof d.updatedAt === 'string' ? d.updatedAt : null,
  };
}

async function fetchServer(settings: SyncSettings): Promise<ServerState> {
  const res = await fetch(`${API_URL}/records`, {
    headers: { Authorization: `Bearer ${settings.passphrase}` },
  });
  if (res.status === 404) return { version: VERSION, revision: 0, records: {}, updatedAt: null };
  if (!res.ok) throw new Error(`sync fetch failed: ${res.status}`);
  return normalizeState(await res.json());
}

async function putServer(settings: SyncSettings, baseRevision: number, records: Records) {
  const res = await fetch(`${API_URL}/records`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${settings.passphrase}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ version: VERSION, baseRevision, records }),
  });
  if (res.status === 409) return { ok: false as const, state: normalizeState(await res.json()) };
  if (!res.ok) throw new Error(`sync put failed: ${res.status}`);
  return { ok: true as const, state: normalizeState(await res.json()) };
}

/** サーバーの記録と、この端末の今の記録を合わせて保存する。まだ送るものが残っていれば true */
function absorb(state: ServerState, base: Records): boolean {
  const merged = mergeRecords(base, collectRecords(), state.records);
  applyRecords(merged);
  const dirty = !same(merged, state.records);
  setMeta({ revision: state.revision, dirty, updatedAt: state.updatedAt ?? undefined, base: state.records });
  return dirty;
}

/** どこから変わったかの基準。分からないときは空にする（両方の記録を残す） */
function baseFor(state: ServerState): Records {
  const meta = getMeta();
  if (state.revision === 0 || meta.revision === 0) return {}; // はじめて合わせる・サーバーの記録が消えた
  if (state.revision < meta.revision) return {}; // サーバーの記録が古いものに戻った（この端末の記録を消さない）
  if (state.revision === meta.revision && meta.updatedAt && state.updatedAt !== meta.updatedAt) return {}; // 同時に送って、同じ版番号のまま中身が分かれた
  if (meta.base) return meta.base;
  // 基準を持たない頃の記録：版番号が同じならサーバーの記録、未送信が無ければこの端末の記録が基準になる
  if (state.revision === meta.revision) return state.records;
  return meta.dirty ? {} : collectRecords();
}

const MAX_ROUNDS = 5;

/** 前に合わせたときのサーバーの記録。まだ合わせたことが無ければ undefined */
function lastKnownServer(): ServerState | undefined {
  const { revision, base, updatedAt } = getMeta();
  return revision > 0 && base ? { version: VERSION, revision, records: base, updatedAt } : undefined;
}

/** サーバーと合わせて、未送信分を送る。送っている間に変わった分は、続けて送る。receive が false なら、先に受け取らずに送る */
async function syncRounds(settings: SyncSettings, receive: boolean): Promise<string> {
  const changed = () => activePassphrase() !== settings.passphrase; // 通信中に合言葉が変わった・「同期しない」にした
  let state = receive ? undefined : lastKnownServer();
  if (!state) {
    state = await fetchServer(settings);
    lastFetchAt = Date.now();
  }
  for (let round = 0; round < MAX_ROUNDS; round++) {
    if (changed()) return '同期中';
    if (!absorb(state, baseFor(state))) {
      urgent = false;
      return '同期済み';
    }
    if (isTextEditing()) {
      urgent = true; // 入力欄から離れたときに送る
      return '未送信';
    }
    const sent = collectRecords();
    urgent = false; // 送っている間に変わったら、また true になる
    const result = await putServer(settings, state.revision, sent);
    if (changed()) return '同期中';
    if (result.ok) {
      if (!absorb(result.state, sent)) return '同期済み';
      if (!urgent || isTextEditing()) return '未送信'; // 次の送信に一緒に送る・入力欄から離れたときに送る
    }
    state = result.state;
  }
  return '未送信';
}

/** サーバーと合わせる。receive が false なら、先に受け取らずに未送信分だけを送る */
export async function reconcileSync(force = false, receive = true): Promise<void> {
  if (inFlight) return inFlight;
  const settings = { passphrase: activePassphrase() };
  if (!settings.passphrase) {
    updateStatus('未設定');
    return;
  }
  if (!force && Date.now() - lastFetchAt < 3000) return;
  inFlight = (async () => {
    try {
      updateStatus('同期中');
      updateStatus(await syncRounds(settings, receive));
    } catch {
      urgent = false; // 自動では送り直さない
      updateStatus('同期できなかった');
    } finally {
      inFlight = null;
    }
  })();
  return inFlight;
}

/** 閉じるとき・タブを離れるときの送信（失敗したら次に開いたときに合わせ直す）
 *  閉じる瞬間は事前確認（プリフライト）付きの通信が途中で切れることがあるため、
 *  合言葉を本文に入れた単純な形で送る */
export function sendSyncOnClose(): void {
  const settings = { passphrase: activePassphrase() };
  const meta = getMeta();
  if (!settings.passphrase || !meta.dirty) return;
  const payload = JSON.stringify({ version: VERSION, baseRevision: meta.revision, records: collectRecords(), passphrase: settings.passphrase });
  // ビーコンはブラウザが送信を引き受けるので、ページが閉じても届く
  const beaconed = typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function'
    ? navigator.sendBeacon(`${API_URL}/records`, new Blob([payload], { type: 'text/plain;charset=UTF-8' }))
    : false;
  if (beaconed) return;
  void fetch(`${API_URL}/records`, {
    method: 'PUT',
    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
    body: payload,
    keepalive: true,
  }).catch(() => {});
}

/** 通信中ならそれが終わってから、サーバーと合わせる */
function syncAfterCurrent(): void {
  updateStatus('同期中');
  void (inFlight ?? Promise.resolve()).then(() => reconcileSync(true));
}

/** 「同期しない」を切り替える。戻したら、覚えている合言葉ですぐ同期する */
export function setSyncOff(off: boolean): void {
  writeJson(SETTINGS_NAME, { ...getSettings(), off });
  if (off) updateStatus('');
  else syncAfterCurrent();
}

/** 合言葉を保存して同期する（前と同じ合言葉なら、同期だけする）。空なら何もしない */
export function saveAndSync(passphrase: string): void {
  const pass = passphrase.trim();
  if (!pass) return;
  const before = getSettings();
  writeJson(SETTINGS_NAME, { passphrase: pass });
  if (before.passphrase !== pass) {
    // 基準を空にして、この端末の記録とサーバーの記録の両方を残す
    writeJson(META_NAME, { revision: 0, dirty: Object.keys(collectRecords()).length > 0, base: {} });
  }
  syncAfterCurrent();
}

/** 起動時に1回だけ呼ぶ */
export function initSync(): void {
  if (initialized) return;
  initialized = true;
  updateStatus('同期中');
  addEventListener('pagehide', sendSyncOnClose);
  // 文章入力中は送らず、入力欄から離れた時点で送る
  document.addEventListener('focusout', () => {
    if (urgent && getMeta().dirty) queueSend();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') sendSyncOnClose();
    else void reconcileSync();
  });
  addEventListener('online', () => void reconcileSync(true));
  void reconcileSync(true);
}
