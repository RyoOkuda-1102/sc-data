// 同期の記録の合わせ方（画面や通信とは切り離してある）
//   base：前に合わせたときの記録／local：この端末の記録／server：サーバーの記録
//   base から変わった方を残す。両方が同じところを変えていたら、この端末の方を残す
export type Records = Record<string, unknown>;

export const isRecord = (v: unknown): v is Records => typeof v === 'object' && v !== null && !Array.isArray(v);

/** 中身が同じか（キーの並び順は問わない） */
export function same(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => same(x, b[i]));
  if (!isRecord(a) || !isRecord(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((k) => Object.hasOwn(b, k) && same(a[k], b[k]));
}

/** id の並び（間違えた問題）：この端末で外したものを外し、足したものを足す */
function mergeList(base: unknown[], local: unknown[], server: unknown[]): unknown[] {
  const kept = server.filter((x) => local.includes(x) || !base.includes(x));
  return [...kept, ...local.filter((x) => !base.includes(x) && !kept.includes(x))];
}

function mergeObject(base: Records, local: Records, server: Records, deep: boolean): Records {
  const out: Records = {};
  for (const k of new Set([...Object.keys(server), ...Object.keys(local)])) {
    const [b, l, s] = [base, local, server].map((o) => (Object.hasOwn(o, k) ? o[k] : undefined));
    const v = deep && isRecord(l) && isRecord(s) ? mergeObject(isRecord(b) ? b : {}, l, s, deep) : same(l, b) ? s : l;
    if (v !== undefined) out[k] = v;
  }
  return out;
}

/**
 * ランダムの出題（<区分>:randomRun）：同じ出題なら、答えを問題ごとに合わせる
 *   違う出題なら混ぜない（順番が壊れるため）。前に合わせた後に新しく始めた方を残し、両方で始めていたら後から始めた方を残す
 */
function mergeRun(base: unknown, local: Records, server: unknown): Records {
  if (!isRecord(server)) return local;
  const sameRun = (a: unknown, b: Records) => isRecord(a) && a.startedAt === b.startedAt && same(a.order, b.order);
  if (sameRun(local, server)) return mergeObject(sameRun(base, local) ? (base as Records) : {}, local, server, true);
  if (sameRun(base, local)) return server;
  if (sameRun(base, server)) return local;
  return Number(local.startedAt) > Number(server.startedAt) ? local : server;
}

/** 保存名ごとに、問題（午後の答えは解答欄）ごとに合わせる。採点の結果は点数とチェックが食い違わないよう、問題ごとにまとめて扱う */
export function mergeRecords(base: Records, local: Records, server: Records): Records {
  const out: Records = { ...server };
  for (const [name, l] of Object.entries(local)) {
    const b = base[name];
    const s = server[name];
    if (name.endsWith(':randomRun') && isRecord(l)) out[name] = mergeRun(b, l, s);
    else if (Array.isArray(l)) out[name] = mergeList(Array.isArray(b) ? b : [], l, Array.isArray(s) ? s : []);
    else if (isRecord(l)) out[name] = mergeObject(isRecord(b) ? b : {}, l, isRecord(s) ? s : {}, !name.endsWith(':graded'));
    else out[name] = l;
  }
  return out;
}
