// キー操作：キーを押すと、そのキーが data-key に書かれた「今見えていて押せる」要素を押す
//   例：<button data-key="ArrowLeft">前</button>
//   ← を押すのと「前」を押すのは同じ動きになる。同じキーの要素が複数見えていれば最初の1つだけ
//   details の見出しをキーで開いたときは、その見出しを一番上までスクロールする（閉じたとき・マウスで押したときは動かさない）
//   キー操作はオフにできる（設定はブラウザに保存）。オフのときはキーが効かず、ボタンの中のキーの表示も消す
import { plainKey } from './dom';
import { load } from './storage';

/** キー操作の設定の保存名（true：オン） */
export const KEYS_SETTING = 'settings:keys';

/** キー操作のオン・オフを画面に反映する（オフなら html に data-keys-off を付け、CSS でキーの表示を消す） */
export function applyKeysSetting(on: boolean): void {
  document.documentElement.toggleAttribute('data-keys-off', !on);
}

const visible = (el: HTMLElement) => el.getClientRects().length > 0 && !(el as HTMLButtonElement).disabled;

/** 起動時に1回だけ呼ぶ */
export function installKeys(): void {
  applyKeysSetting(load(KEYS_SETTING, true));
  addEventListener('keydown', (e) => {
    if (e.defaultPrevented || !plainKey(e)) return; // 選んでいる要素がもう受け取ったキーは、ここでは扱わない
    if (!load(KEYS_SETTING, true)) return;
    if (document.querySelector('dialog[open]')) return; // 使い方の窓を開いている間は、後ろの画面のボタンを押さない
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key; // 英字は CapsLock があっても小文字の data-key で探す
    const el = [...document.querySelectorAll<HTMLElement>(`[data-key="${CSS.escape(key)}"]`)].find(visible);
    if (!el) return;
    e.preventDefault();
    el.click();
    // 見出し（解説・ヒントなど）をキーで開いたら、その見出しを一番上までスクロールする（画面の外で開いても分かるように）
    const box = el.tagName === 'SUMMARY' ? el.parentElement : null;
    if (box instanceof HTMLDetailsElement)
      requestAnimationFrame(() => box.open && el.scrollIntoView({ block: 'start', behavior: 'smooth' }));
  });
}
