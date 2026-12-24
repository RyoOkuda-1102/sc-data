// URL の # で開く画面を決める
//   #<区分>        → その区分の一覧
//   #<問題 id>     → その問題（id は「区分-まとまり-番号」）
//   #<区分>-wrong-<まとまり>-<番号> → 間違えた問題のまとまりから開いたその問題（元の問題の答えとは別に解き直す）
//   #<区分>-random-<まとまり>-<番号> → ランダムの出題で開いたその問題（答える前の状態で出し、前後はばらばらの順で移る）
//   #<カードの区分> → 単語帳
// # はブラウザの「戻る」「進む」やアドレス欄でも変わるので、React の外の値として読む（useSyncExternalStore）
import { useSyncExternalStore } from 'react';
import { CARD_SECTION, NOTEBOOK, PROBLEM_BY_ID, SECTIONS } from './notebook';
import type { Problem } from './types';

/** 古い形の # を新しい形に直す（notebook.json の redirects） */
export function redirect(hash: string): string {
  for (const [pattern, replacement] of NOTEBOOK.redirects ?? []) {
    const re = new RegExp(pattern);
    if (re.test(hash)) return hash.replace(re, replacement);
  }
  return hash;
}

const currentHash = () => redirect(location.hash.slice(1));

const REVIEW = '-wrong-';

/** 間違えた問題のまとまりから開くときの # */
export function reviewHash(p: Problem): string {
  return `${p.section}${REVIEW}${p.set}-${p.no}`;
}

const RANDOM = '-random-';

/** ランダムの出題で開くときの # */
export function randomHash(p: Problem): string {
  return `${p.section}${RANDOM}${p.set}-${p.no}`;
}

export function go(hash: string): void {
  location.hash = hash;
}

/** 単語帳のカードを開く合図の名前（受け取るのは views/CardsView.tsx） */
export const OPEN_CARD = 'opencard';

/** 単語帳へ移り、その用語のカードを答えつきで開く（同じ語を続けて押しても開くよう、# でなく合図で渡す） */
export function openCard(term: string): void {
  if (!CARD_SECTION) return;
  dispatchEvent(new CustomEvent(OPEN_CARD, { detail: term }));
  go(CARD_SECTION.id);
}

/**
 * 起動時に1回だけ呼ぶ：古い形の # を書き換え、# が変わるたびにスクロール位置を決める
 *   ほかのタブから、そのタブで最後に見ていた画面へ戻ったとき：前のスクロール位置へ戻す
 *   それ以外（同じタブの中で移ったとき・別の画面を開いたとき）：画面の先頭へ戻す
 *   （ボタンでも「戻る」「進む」でも同じように動く）
 */
export function installRouting(): void {
  const fix = () => {
    const h = location.hash.slice(1);
    if (currentHash() !== h) history.replaceState(null, '', '#' + currentHash());
  };
  // タブごとに、最後に見ていた画面（#）とそのスクロール位置
  const seen: Record<string, { hash: string; y: number }> = {};
  let hash = currentHash();
  let restoring = false; // 位置を戻し終えるまで、記録しない（隠れた画面の分だけページが縮んで動いた位置を残さない）
  addEventListener('scroll', () => {
    if (!restoring) seen[parseHash(hash).section] = { hash, y: scrollY };
  });
  // 問題の要素は id が # と同じなので、ブラウザがそこへ飛ぶ。描画のあとにも同じ位置へ動かして打ち消す
  const scrollTo = (y: number) => {
    restoring = true;
    window.scrollTo(0, y);
    requestAnimationFrame(() => {
      window.scrollTo(0, y);
      restoring = false;
    });
  };
  fix();
  scrollTo(0);
  addEventListener('hashchange', () => {
    fix();
    const from = parseHash(hash).section;
    hash = currentHash();
    const to = parseHash(hash).section;
    const back = seen[to];
    scrollTo(to !== from && back?.hash === hash ? back.y : 0);
  });
}

function subscribe(onChange: () => void) {
  addEventListener('hashchange', onChange);
  return () => removeEventListener('hashchange', onChange);
}

/** # が指す区分・問題。review は間違えた問題のまとまりから、random はランダムの出題で開いたか */
export function parseHash(hash: string) {
  let problem: Problem | undefined = PROBLEM_BY_ID[hash];
  // 間の印（-wrong- など）を外して問題を探す
  const via = (mark: string): boolean => {
    const i = hash.indexOf(mark);
    if (problem || i <= 0) return false;
    problem = PROBLEM_BY_ID[hash.slice(0, i) + '-' + hash.slice(i + mark.length)];
    return !!problem;
  };
  const review = via(REVIEW);
  const random = via(RANDOM);
  const section = problem?.section ?? SECTIONS.find((s) => s.id === hash)?.id ?? SECTIONS[0].id;
  return { section, problem, review, random };
}

/** 今の # と、それが指す区分・問題 */
export function useRoute() {
  const hash = useSyncExternalStore(subscribe, currentHash);
  return { hash, ...parseHash(hash) };
}
