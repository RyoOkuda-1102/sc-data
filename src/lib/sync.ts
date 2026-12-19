// 記録の同期：サーバーを正本、ブラウザの保存を作業コピーにする
//   送信は記録が変わったとき（文章入力中は入力欄から離れたとき）と、ページを閉じるとき・タブを離れるとき
//   取得は開いたとき・画面に戻ったとき・通信が戻ったとき
//   競合は全体の版番号で判定する。サーバーが進んでいたら、古い端末の未送信分は捨ててサーバーの記録を取り込む
import { NOTEBOOK, SECTIONS } from './notebook';

export const SYNC_EXTERNAL_EVENT = 'sc-sync-external';
export const SYNC_STATUS_EVENT = 'sc-sync-status';

const PREFIX = `${NOTEBOOK.storage}:`;
const SETTINGS_NAME = 'sync:settings';
const META_NAME = 'sync:meta';
const VERSION = 1;
// 同期APIはこのページ専用のものなので、URLはここに決め打ちする（設定画面では合言葉だけ入れる）
const API_URL = 'https://sc-data-sync.ryookuda-sc.workers.dev';

type Records = Record<string, unknown>;

interface SyncSettings {
  passphrase: string;
}

interface SyncMeta {
  revision: number;
  dirty: boolean;
  updatedAt?: string;
}

interface ServerState {
  version: number;
  revision: number;
  records: Records;
  updatedAt?: string | null;
}

export interface SyncStatus {
  configured: boolean;
  dirty: boolean;
  revision: number;
  message: string;
  lastSyncedAt?: string;
}

let status: SyncStatus = { configured: false, dirty: false, revision: 0, message: '未設定' };
let initialized = false;
let lastFetchAt = 0;
let inFlight: Promise<void> | null = null;

const rawKey = (name: string) => `${PREFIX}${name}`;
const isRecord = (v: unknown): v is Records => typeof v === 'object' && v !== null && !Array.isArray(v);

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

/** 同期する保存名か（復習画面だけの一時的な記録と、設定は同期しない） */
export function isSyncedStorageName(name: string): boolean {
  if (name.startsWith('sync:') || name.startsWith('settings:')) return false;
  const [sectionId, field] = name.split(':');
  const section = SECTIONS.find((s) => s.id === sectionId);
  if (!section || !field) return false;
  if (section.kind === 'cards') return field === 'known';
  if (section.layout === 'instant') return ['answers', 'wrong', 'closed', 'hint'].includes(field);
  return ['answers', 'graded'].includes(field);
}

function getSettings(): SyncSettings {
  const s = readJson<SyncSettings>(SETTINGS_NAME, { passphrase: '' });
  return { passphrase: s.passphrase ?? '' };
}

export function getSyncSettingsForForm(): SyncSettings {
  return getSettings();
}

function getMeta(): SyncMeta {
  const m = readJson<SyncMeta>(META_NAME, { revision: 0, dirty: false });
  return { revision: typeof m.revision === 'number' ? m.revision : 0, dirty: !!m.dirty, updatedAt: m.updatedAt };
}

function setMeta(meta: SyncMeta): void {
  writeJson(META_NAME, meta);
  updateStatus(status.message);
}

function updateStatus(message: string): void {
  const settings = getSettings();
  const meta = getMeta();
  status = {
    configured: !!settings.passphrase,
    dirty: meta.dirty,
    revision: meta.revision,
    message,
    lastSyncedAt: meta.updatedAt,
  };
  dispatchEvent(new CustomEvent(SYNC_STATUS_EVENT));
}

export function getSyncStatus(): SyncStatus {
  return status;
}

/** 同期する記録が変わったことを覚えて、その場で送る（文章入力中は入力欄から離れるまで待つ） */
export function markSyncDirty(): void {
  const meta = getMeta();
  if (!meta.dirty) setMeta({ ...meta, dirty: true });
  updateStatus('未送信');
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
    void flushSend();
  }, 300);
}

async function flushSend(): Promise<void> {
  await reconcileSync(true);
  if (getMeta().dirty && !isTextEditing()) queueSend();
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

function applyRecords(records: Records): void {
  const next: Records = {};
  for (const [name, value] of Object.entries(records)) if (isSyncedStorageName(name)) next[name] = value;
  const changed: string[] = [];
  for (let i = localStorage.length - 1; i >= 0; i--) {
    const key = localStorage.key(i);
    if (!key?.startsWith(PREFIX)) continue;
    const name = key.slice(PREFIX.length);
    if (isSyncedStorageName(name) && !(name in next)) {
      localStorage.removeItem(key);
      changed.push(name);
    }
  }
  for (const [name, value] of Object.entries(next)) {
    localStorage.setItem(rawKey(name), JSON.stringify(value));
    changed.push(name);
  }
  dispatchEvent(new CustomEvent(SYNC_EXTERNAL_EVENT, { detail: { names: changed } }));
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

async function putServer(settings: SyncSettings, baseRevision: number, records: Records, keepalive = false) {
  const res = await fetch(`${API_URL}/records`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${settings.passphrase}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ version: VERSION, baseRevision, records }),
    keepalive,
  });
  if (res.status === 409) return { ok: false as const, state: normalizeState(await res.json()) };
  if (!res.ok) throw new Error(`sync put failed: ${res.status}`);
  return { ok: true as const, state: normalizeState(await res.json()) };
}

function acceptServer(state: ServerState, message: string): void {
  applyRecords(state.records);
  setMeta({ revision: state.revision, dirty: false, updatedAt: state.updatedAt ?? new Date().toISOString() });
  updateStatus(message);
}

async function sendCurrent(settings: SyncSettings): Promise<void> {
  const meta = getMeta();
  const result = await putServer(settings, meta.revision, collectRecords());
  acceptServer(result.state, result.ok ? '同期済み' : 'サーバーの記録を取り込んだ');
}

/** サーバーと合わせる。未送信分は、サーバーが進んでいなければ送り、進んでいたら捨てる */
export async function reconcileSync(force = false): Promise<void> {
  if (inFlight) return inFlight;
  const settings = getSettings();
  if (!settings.passphrase) {
    updateStatus('未設定');
    return;
  }
  if (!force && Date.now() - lastFetchAt < 3000) return;
  inFlight = (async () => {
    try {
      updateStatus('同期中');
      const server = await fetchServer(settings);
      lastFetchAt = Date.now();
      const meta = getMeta();
      const local = collectRecords();
      const hasLocal = Object.keys(local).length > 0;
      if (server.revision === meta.revision && (meta.dirty || (server.revision === 0 && hasLocal))) {
        await sendCurrent(settings);
        return;
      }
      if (server.revision !== meta.revision) {
        acceptServer(server, '同期済み');
        return;
      }
      updateStatus(meta.dirty ? '未送信' : '同期済み');
    } catch {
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
  const settings = getSettings();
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
  })
    .then(async (res) => {
      if (!res.ok) return;
      const state = normalizeState(await res.json());
      setMeta({ revision: state.revision, dirty: false, updatedAt: state.updatedAt ?? new Date().toISOString() });
    })
    .catch(() => {});
}

export async function syncNow(): Promise<void> {
  await reconcileSync(true);
}

/** 合言葉を保存する（空にすると同期を止める） */
export function saveSyncSettings(passphrase: string): string {
  const pass = passphrase.trim();
  if (!pass) {
    writeJson(SETTINGS_NAME, { passphrase: '' });
    updateStatus('未設定');
    return '';
  }
  const before = getSettings();
  writeJson(SETTINGS_NAME, { passphrase: pass });
  if (before.passphrase !== pass) {
    writeJson(META_NAME, { revision: 0, dirty: Object.keys(collectRecords()).length > 0 });
  }
  updateStatus('同期中');
  void reconcileSync(true);
  return '';
}

/** 起動時に1回だけ呼ぶ */
export function initSync(): void {
  if (initialized) return;
  initialized = true;
  updateStatus(getSettings().passphrase ? '同期中' : '未設定');
  addEventListener('pagehide', sendSyncOnClose);
  // 文章入力中は送らず、入力欄から離れた時点で送る
  document.addEventListener('focusout', () => {
    if (getMeta().dirty) queueSend();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') sendSyncOnClose();
    else void reconcileSync();
  });
  addEventListener('online', () => void reconcileSync(true));
  void reconcileSync(true);
}
