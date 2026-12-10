// キー操作：キーを押すと、そのキーが data-key に書かれた「今見えていて押せる」要素を押す
//   例：<button data-key="ArrowLeft">← 前の問題</button>
//   ← を押すのと「前の問題」を押すのは同じ動きになる。同じキーの要素が複数見えていれば最初の1つだけ
import { plainKey } from './dom';

const visible = (el: HTMLElement) => el.getClientRects().length > 0 && !(el as HTMLButtonElement).disabled;

/** 起動時に1回だけ呼ぶ */
export function installKeys(): void {
  addEventListener('keydown', (e) => {
    if (!plainKey(e)) return;
    const el = [...document.querySelectorAll<HTMLElement>(`[data-key="${CSS.escape(e.key)}"]`)].find(visible);
    if (!el) return;
    e.preventDefault();
    el.click();
  });
}
