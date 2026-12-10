// URL の # で開く画面を決める
//   #<区分>        → その区分の一覧
//   #<問題 id>     → その問題（id は「区分-まとまり-番号」）
//   #<カードの区分> → 単語帳
import { useEffect, useState } from 'react';
import { NOTEBOOK, PROBLEM_BY_ID, SECTIONS } from './notebook';

/** 古い形の # を新しい形に直す（notebook.json の redirects） */
export function redirect(hash: string): string {
  for (const [pattern, replacement] of NOTEBOOK.redirects ?? []) {
    const re = new RegExp(pattern);
    if (re.test(hash)) return hash.replace(re, replacement);
  }
  return hash;
}

export function go(hash: string): void {
  location.hash = hash;
}

/** 今の # と、それが指す区分・問題 */
export function useRoute() {
  const read = () => {
    const h = location.hash.slice(1);
    const r = redirect(h);
    if (r !== h) history.replaceState(null, '', '#' + r);
    return r;
  };
  const [hash, setHash] = useState(read);
  useEffect(() => {
    const on = () => setHash(read());
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  const problem = PROBLEM_BY_ID[hash];
  const section = problem?.section ?? SECTIONS.find((s) => s.id === hash)?.id ?? SECTIONS[0].id;
  return { hash, section, problem };
}
