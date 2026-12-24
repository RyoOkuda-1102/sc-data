// sc-data 記録同期API（Cloudflare Workers + D1）
// 合言葉ごとに記録を分ける（1つの合言葉が表の1行。表の形は schema.sql）。全体の版番号が合わない送信は 409 で弾き、サーバーの記録を返す
// 前は KV に保存していた。D1 にまだ無い合言葉は、KV にある記録を1回だけ D1 へ写す
interface Statement {
  bind(...values: unknown[]): Statement;
  first<T>(): Promise<T | null>;
}

interface Env {
  DB: { prepare(sql: string): Statement };
  RECORDS?: { get(key: string, type: 'json'): Promise<unknown> }; // 前の保存場所（写し終わったら外してよい）
}

interface Row {
  revision: number;
  records: string;
  updated_at: string;
}

interface ServerState {
  version: number;
  revision: number;
  records: Record<string, unknown>;
  updatedAt: string | null;
}

// Cloudflare Pages だけを許可する。プレビュー用URL（*.sc-kakomon-study.pages.dev）も許可
const ALLOWED_ORIGINS = new Set(['https://sc-kakomon-study.pages.dev']);
const isAllowedOrigin = (origin: string): boolean =>
  ALLOWED_ORIGINS.has(origin) || origin.endsWith('.sc-kakomon-study.pages.dev');
const VERSION = 1;
const MAX_BODY_BYTES = 1024 * 1024;

function corsHeaders(request: Request): Record<string, string> {
  const origin = request.headers.get('Origin') ?? '';
  const allowed = isAllowedOrigin(origin) ? origin : 'https://sc-kakomon-study.pages.dev';
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Methods': 'GET, PUT, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function json(request: Request, body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(request), 'Content-Type': 'application/json; charset=utf-8' },
  });
}

async function recordKey(passphrase: string): Promise<string> {
  const bytes = new TextEncoder().encode(passphrase);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
  return `records:${hex}`;
}

function emptyState(): ServerState {
  return { version: VERSION, revision: 0, records: {}, updatedAt: null };
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** 記録を新しく入れる。同じ合言葉の行がもうあれば、何もせず false */
async function insertState(env: Env, key: string, state: ServerState): Promise<boolean> {
  const row = await env.DB.prepare(
    'INSERT INTO records (id, revision, records, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT (id) DO NOTHING RETURNING revision',
  )
    .bind(key, state.revision, JSON.stringify(state.records), state.updatedAt)
    .first();
  return row !== null;
}

/** 版番号が前と同じときだけ、記録を書き換える。ほかの端末が先に書いていたら false */
async function updateState(env: Env, key: string, state: ServerState): Promise<boolean> {
  const row = await env.DB.prepare('UPDATE records SET revision = ?, records = ?, updated_at = ? WHERE id = ? AND revision = ? RETURNING revision')
    .bind(state.revision, JSON.stringify(state.records), state.updatedAt, key, state.revision - 1)
    .first();
  return row !== null;
}

async function selectState(env: Env, key: string): Promise<ServerState | null> {
  const row = await env.DB.prepare('SELECT revision, records, updated_at FROM records WHERE id = ?').bind(key).first<Row>();
  return row && { version: VERSION, revision: row.revision, records: JSON.parse(row.records), updatedAt: row.updated_at };
}

async function readState(env: Env, key: string): Promise<ServerState> {
  const saved = await selectState(env, key);
  if (saved) return saved;
  const old = await env.RECORDS?.get(key, 'json');
  if (!isRecord(old) || typeof old.revision !== 'number' || !isRecord(old.records)) return emptyState();
  const state: ServerState = {
    version: VERSION,
    revision: old.revision,
    records: old.records,
    updatedAt: typeof old.updatedAt === 'string' ? old.updatedAt : new Date().toISOString(),
  };
  // 写している間にほかの端末が先に入れていたら、そちらを返す
  return (await insertState(env, key, state)) ? state : ((await selectState(env, key)) ?? state);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(request) });
    if (url.pathname !== '/records') return json(request, { error: 'not found' }, 404);
    if (!env.DB) return json(request, { error: 'DB (D1) binding is missing' }, 500);

    const auth = request.headers.get('Authorization') ?? '';
    let passphrase = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';

    if (request.method === 'GET') {
      if (!passphrase) return json(request, { error: 'unauthorized' }, 401);
      return json(request, await readState(env, await recordKey(passphrase)));
    }
    // POST は閉じるときのビーコン送信（sendBeacon）用で、PUT と同じ扱い
    if (request.method !== 'PUT' && request.method !== 'POST') return json(request, { error: 'method not allowed' }, 405);

    const text = await request.text();
    if (new TextEncoder().encode(text).length > MAX_BODY_BYTES) return json(request, { error: 'too large' }, 413);
    let body: unknown;
    try {
      body = JSON.parse(text);
    } catch {
      return json(request, { error: 'invalid json' }, 400);
    }
    // 閉じるときの送信は事前確認（プリフライト）を避けるため、合言葉を本文に入れて送る
    if (!passphrase && isRecord(body) && typeof body.passphrase === 'string') passphrase = body.passphrase.trim();
    if (!passphrase) return json(request, { error: 'unauthorized' }, 401);
    const key = await recordKey(passphrase);
    if (!isRecord(body) || typeof body.baseRevision !== 'number' || !isRecord(body.records)) {
      return json(request, { error: 'invalid body' }, 400);
    }

    const next: ServerState = {
      version: VERSION,
      revision: body.baseRevision + 1,
      records: body.records,
      updatedAt: new Date().toISOString(),
    };
    // ふだんは書き換えの1回で終わる。合わなかったときだけ、今の記録を読む
    if (body.baseRevision > 0 && (await updateState(env, key, next))) return json(request, next);
    const current = await readState(env, key);
    if (body.baseRevision !== current.revision) return json(request, current, 409);
    const saved = current.revision === 0 ? await insertState(env, key, next) : await updateState(env, key, next);
    return saved ? json(request, next) : json(request, await readState(env, key), 409);
  },
};
