// 問題集の読み込み：notebooks/<名前>/ の設定・問題・カードをまとめ、画面で使う形にそろえる
//   virtual:notebook は vite.config.js が、ビルドする問題集のファイルをまとめて作る
import data from 'virtual:notebook';
import type { Card, CardSection, Notebook, Problem, ProblemSection, QuestionSet } from './types';

export const NOTEBOOK: Notebook = data.config;

export const SETS: Record<string, QuestionSet> = Object.fromEntries(NOTEBOOK.sets.map((s) => [s.id, s]));
export const SECTIONS = NOTEBOOK.sections;
export const PROBLEM_SECTIONS = SECTIONS.filter((s): s is ProblemSection => s.kind === 'problems');
export const CARD_SECTION = SECTIONS.find((s): s is CardSection => s.kind === 'cards');

/** 全部の問題（まとまりは新しい順、その中は番号順）。problems/<区分>/*.json は1ファイルに1問でも、配列で何問でもよい */
export const PROBLEMS: Problem[] = data.problems
  .flatMap(({ section, data }) => {
    const layout = PROBLEM_SECTIONS.find((s) => s.id === section)?.layout;
    if (!layout) throw new Error(`notebook.json に区分 ${section} がない`);
    return [data].flat().map((p) => ({ ...p, section, layout, id: `${section}-${p.set}-${p.no}` }) as Problem);
  })
  .sort((a, b) => SETS[b.set].order - SETS[a.set].order || a.no - b.no);

export const PROBLEM_BY_ID: Record<string, Problem> = Object.fromEntries(PROBLEMS.map((p) => [p.id, p]));

export const CARDS: Card[] = data.cards;

/** 用語の名前 → カード（問題の cards から引く） */
export const CARD_BY_TERM: Record<string, Card> = Object.fromEntries(CARDS.map((c) => [c.term, c]));

/** カードの出典の表示とリンク先（区分の cardSource の書き方で作る） */
export function sourceOfCard(x: Card): { label: string; link?: string; href?: string } {
  const p = PROBLEM_BY_ID[x.from[0]];
  const fmt = PROBLEM_SECTIONS.find((s) => s.id === p?.section)?.cardSource;
  if (!p || !fmt) return { label: x.from[0] ?? '' };
  const label = fill(fmt.label, { set: SETS[p.set].label, no: p.no });
  return { label, link: fill(fmt.link, { label }), href: '#' + p.id };
}

/** 「{no}　{title}」のような書き方に値を入れる */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k) => (k in values ? String(values[k]) : m));
}

/** 区分の中の問題を、まとまりごとに分ける（新しいまとまりが先） */
export function groupBySet(section: string): [QuestionSet, Problem[]][] {
  const groups = new Map<string, Problem[]>();
  for (const p of PROBLEMS) if (p.section === section) groups.set(p.set, [...(groups.get(p.set) ?? []), p]);
  return [...groups].map(([id, ps]) => [SETS[id], ps]);
}

/** 同じまとまりの前後の問題 */
export function neighbors(p: Problem): { prev: string; next: string } {
  const same = PROBLEMS.filter((x) => x.section === p.section && x.set === p.set);
  const i = same.indexOf(p);
  return { prev: same[i - 1]?.id ?? '', next: same[i + 1]?.id ?? '' };
}
