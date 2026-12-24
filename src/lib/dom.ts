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

/**
 * ボタンでない要素（選択肢の行・カードなど）を、ボタンと同じように Tab で選べて Enter／スペースで押せるようにする props
 *   例：<li {...asButton(() => choose('ア'))}>
 *   中のリンクやボタンを押したとき（クリックでもキーでも）は何もしない。リンクはそのまま開く
 */
export function asButton(onPress: () => void) {
  type Ev = { target: EventTarget; currentTarget: EventTarget };
  const fromInner = (e: Ev) => {
    const hit = (e.target as Element).closest('a, button, input, select, textarea, label');
    return !!hit && hit !== e.currentTarget && (e.currentTarget as Element).contains(hit);
  };
  return {
    role: 'button',
    tabIndex: 0,
    onClick: (e: Ev) => {
      if (!fromInner(e)) onPress();
    },
    onKeyDown: (e: Ev & { key: string; preventDefault: () => void }) => {
      if ((e.key !== 'Enter' && e.key !== ' ') || fromInner(e)) return;
      e.preventDefault(); // lib/keys.ts の同じキーの操作や、スペースでのスクロールを止める
      onPress();
    },
  };
}

/** キー操作を受け付けてよいか（修飾キーや入力欄の中では受け付けない。チェックボックスは文字を入れないので受け付ける） */
export function plainKey(e: KeyboardEvent): boolean {
  const el = e.target as HTMLElement;
  const typing = /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) && (el as HTMLInputElement).type !== 'checkbox';
  return !(e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || typing);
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

/**
 * 採点で比べるときに、全角半角・空白・句読点・引用符の違いをそろえる
 * 「.」「,」は句読点として使われたもの（英数字に挟まれていないもの）だけ無視する。
 * 「1.1」「example.com」「1,000」のように英数字に挟まれたものは答えの一部として残す
 */
export function normalizeAnswer(s: string): string {
  return String(s || '')
    .normalize('NFKC')
    .replace(/[“”″]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[\s。、]/g, '')
    .replace(/(?<![0-9a-z])[.,]|[.,](?![0-9a-z])/gi, '')
    .toLowerCase();
}
