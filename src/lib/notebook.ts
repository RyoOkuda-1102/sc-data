// 問題集の読み込み：notebooks/<名前>/ の設定・問題・カードをまとめ、画面で使う形にそろえる
//   virtual:notebook は vite.config.js が、ビルドする問題集のファイルをまとめて作る
import data from 'virtual:notebook';
import type { Card, CardSection, GroupBy, Notebook, Problem, ProblemSection, QuestionSet } from './types';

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

/** 一覧の1つのグループ（まとまり1つか、分類1つ）。id は開閉を覚えるキーにも使う */
export interface Group {
  id: string;
  label: string;
  problems: Problem[];
}

const categories = NOTEBOOK.categories ?? [];

/** その問題が入るグループの id と名前 */
function groupOf(p: Problem, by: GroupBy): { id: string; label: string } {
  if (by === 'set') return { id: p.set, label: SETS[p.set].label };
  return { id: 'category:' + p.category, label: p.category ?? '' };
}

/** 問題をグループに分ける。まとまりは渡した並びで出てきた順、分類は notebook.json の categories の順。グループの中は渡した並びのまま */
export function groupProblems(problems: Problem[], by: GroupBy): Group[] {
  const groups = new Map<string, Group>();
  for (const p of problems) {
    const { id, label } = groupOf(p, by);
    if (!groups.has(id)) groups.set(id, { id, label, problems: [] });
    groups.get(id)!.problems.push(p);
  }
  const all = [...groups.values()];
  return by === 'category' ? all.sort((a, b) => categories.indexOf(a.label) - categories.indexOf(b.label)) : all;
}

/** 区分の問題を、グループに分ける（まとまりは新しい順） */
export function groupsOf(section: string, by: GroupBy): Group[] {
  return groupProblems(
    PROBLEMS.filter((p) => p.section === section),
    by,
  );
}

/** 分類の見出し（ランダムに出す範囲を選ぶ画面で、分類をまとめる） */
export const CATEGORY_GROUPS = NOTEBOOK.categoryGroups ?? [];

/** 選んだグループ（まとまり・分類の id）のどれか1つにでも入る問題。重なる問題は1回だけ */
export function pickedProblems(section: string, picked: string[]): Problem[] {
  return PROBLEMS.filter((p) => p.section === section && (['set', 'category'] as const).some((by) => picked.includes(groupOf(p, by).id)));
}

/** ばらばらの順に並べ替えた新しい配列 */
export function shuffled<T>(list: T[]): T[] {
  const a = list.slice();
  for (let n = a.length - 1; n > 0; n--) {
    const r = Math.floor(Math.random() * (n + 1));
    [a[n], a[r]] = [a[r], a[n]];
  }
  return a;
}

/** 同じグループ（一覧の並べ方に合わせる）の前後の問題 */
export function neighbors(p: Problem, by: GroupBy = 'set'): { prev: string; next: string } {
  const same = PROBLEMS.filter((x) => x.section === p.section && groupOf(x, by).id === groupOf(p, by).id);
  const i = same.indexOf(p);
  return { prev: same[i - 1]?.id ?? '', next: same[i + 1]?.id ?? '' };
}
