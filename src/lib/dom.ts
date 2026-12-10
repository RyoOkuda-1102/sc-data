// 画面まわりの小さな道具

/** 画面幅が1100px未満（スマホ・タブレットの並び）か */
export function narrow(): boolean {
  return !matchMedia('(min-width:1100px)').matches;
}

/** 要素の大きさが変わるたびに fn を呼ぶ（その場でも1回呼ぶ）。戻り値で見張りをやめる */
export function observeSize(el: HTMLElement, fn: () => void): () => void {
  fn();
  const ro = new ResizeObserver(() => fn());
  ro.observe(el);
  return () => ro.disconnect();
}

/** 上のタブの高さを、CSS変数 --tabh に入れ続ける（固定表示の位置合わせ用）。ref に渡す */
export function trackTabHeight(el: HTMLElement | null): (() => void) | void {
  if (!el) return;
  return observeSize(el, () => document.documentElement.style.setProperty('--tabh', el.offsetHeight + 'px'));
}

/** キー操作を受け付けてよいか（修飾キーや入力欄の中では受け付けない） */
export function plainKey(e: KeyboardEvent): boolean {
  const tag = (e.target as HTMLElement).tagName;
  return !(e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || /^(INPUT|SELECT|TEXTAREA)$/.test(tag));
}

/** "display:flex;gap:12px" のような文字列を React の style に変える */
export function styleOf(s: string): Record<string, string> {
  const o: Record<string, string> = {};
  for (const part of s.split(';')) {
    const at = part.indexOf(':');
    if (at < 0) continue;
    const k = part.slice(0, at);
    const v = part.slice(at + 1);
    if (k.trim() && v.trim()) o[k.trim().replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())] = v.trim();
  }
  return o;
}

/** 採点で比べるときに、全角半角・空白・句読点・引用符の違いをそろえる */
export function normalizeAnswer(s: string): string {
  return String(s || '')
    .normalize('NFKC')
    .replace(/[“”″]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[\s。．.、，,]/g, '')
    .toLowerCase();
}
