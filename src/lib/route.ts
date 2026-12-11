// URL の # で開く画面を決める
//   #<区分>        → その区分の一覧
//   #<問題 id>     → その問題（id は「区分-まとまり-番号」）
//   #<区分>-wrong-<まとまり>-<番号> → 間違えた問題のまとまりから開いたその問題（答える前の状態で開く）
//   #<カードの区分> → 単語帳
// # はブラウザの「戻る」「進む」やアドレス欄でも変わるので、React の外の値として読む（useSyncExternalStore）
import { useSyncExternalStore } from 'react';
import { NOTEBOOK, PROBLEM_BY_ID, SECTIONS } from './notebook';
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

export function go(hash: string): void {
  location.hash = hash;
}

/**
 * 起動時に1回だけ呼ぶ：古い形の # を書き換え、# が変わるたびに画面の先頭へ戻す
 * （ボタンでも「戻る」「進む」でも同じように動く）
 */
export function installRouting(): void {
  const fix = () => {
    const h = location.hash.slice(1);
    if (currentHash() !== h) history.replaceState(null, '', '#' + currentHash());
  };
  // 問題の要素は id が # と同じなので、ブラウザがそこへ飛ぶ。描画のあとにも先頭へ戻して打ち消す
  const top = () => {
    window.scrollTo(0, 0);
    requestAnimationFrame(() => window.scrollTo(0, 0));
  };
  fix();
  top();
  addEventListener('hashchange', () => {
    fix();
    top();
  });
}

function subscribe(onChange: () => void) {
  addEventListener('hashchange', onChange);
  return () => removeEventListener('hashchange', onChange);
}

/** 今の # と、それが指す区分・問題。review は間違えた問題のまとまりから開いたか */
export function useRoute() {
  const hash = useSyncExternalStore(subscribe, currentHash);
  let problem: Problem | undefined = PROBLEM_BY_ID[hash];
  let review = false;
  const i = hash.indexOf(REVIEW);
  if (!problem && i > 0) {
    problem = PROBLEM_BY_ID[hash.slice(0, i) + '-' + hash.slice(i + REVIEW.length)];
    review = !!problem;
  }
  const section = problem?.section ?? SECTIONS.find((s) => s.id === hash)?.id ?? SECTIONS[0].id;
  return { hash, section, problem, review };
}
