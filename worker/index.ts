// sc-data 記録同期API（Cloudflare Workers + KV）
// 合言葉ごとに記録を分ける。全体の版番号が合わない送信は 409 で弾き、サーバーの記録を返す
interface Env {
  RECORDS: {
    get(key: string, type: 'json'): Promise<unknown>;
    put(key: string, value: string): Promise<void>;
  };
}

interface ServerState {
  version: number;
  revision: number;
  records: Record<string, unknown>;
  updatedAt: string | null;
}

// 移行中は旧GitHub Pagesと新Cloudflare Pagesの両方を許可する。プレビュー用URL（*.sc-kakomon-study.pages.dev）も許可
const ALLOWED_ORIGINS = new Set(['https://ryookuda-1102.github.io', 'https://sc-kakomon-study.pages.dev']);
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

async function readState(env: Env, key: string): Promise<ServerState> {
  const value = await env.RECORDS.get(key, 'json');
  if (!isRecord(value)) return emptyState();
  return {
    version: typeof value.version === 'number' ? value.version : VERSION,
    revision: typeof value.revision === 'number' ? value.revision : 0,
    records: isRecord(value.records) ? value.records : {},
    updatedAt: typeof value.updatedAt === 'string' ? value.updatedAt : null,
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(request) });
    if (url.pathname !== '/records') return json(request, { error: 'not found' }, 404);
    if (!env.RECORDS) return json(request, { error: 'RECORDS KV binding is missing' }, 500);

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

    const current = await readState(env, key);
    if (body.baseRevision !== current.revision) return json(request, current, 409);

    const next: ServerState = {
      version: VERSION,
      revision: current.revision + 1,
      records: body.records,
      updatedAt: new Date().toISOString(),
    };
    await env.RECORDS.put(key, JSON.stringify(next));
    return json(request, next);
  },
};
