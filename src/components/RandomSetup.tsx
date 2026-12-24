// ランダムに出す範囲を選ぶ画面：一覧の切り替えで「ランダム」を選んだときに、一覧の代わりに出す
//   いちばん上に、途中でやめた出題の「続きから」（始めたときに選んだものと、続けるボタン）。その下に、間違えた問題のまとまり、まとまり（試験回など）、分類の順に並べる
//   両方のチェックを合わせ、どれか1つにでも入る問題を全部出す（重なる問題は1回だけ）
//   分類は notebook.json の categoryGroups の見出しでまとめ、見出しのチェックで中をまとめて選べる
import { useState, type ReactNode } from 'react';
import { CATEGORY_GROUPS, groupsOf, pickedProblems, type Group } from '../lib/notebook';
import type { ProblemSection } from '../lib/types';

interface Props {
  section: ProblemSection;
  picked: string[]; // チェックを入れたグループの id
  onPick: (picked: string[]) => void;
  onStart: () => void;
  resume?: Resume; // 途中でやめた出題（無ければ「続きから」の場所ごと出さない）
  review?: ReactNode; // 間違えた問題のまとまり（一覧と同じもの。Toc.tsx）
}

/** 途中でやめた出題の続き：何問目を開くか・全部の数・始めたときに選んでいたグループの id・続けるときの関数 */
export type Resume = { at: number; total: number; picked: string[]; onResume: () => void };

export default function RandomSetup({ section, picked, onPick, onStart, resume, review }: Props) {
  const [empty, setEmpty] = useState(false); // 何も選ばずに始めようとしたか
  const names = section.byCategory!;
  const sets = groupsOf(section.id, 'set');
  const categories = groupsOf(section.id, 'category');
  const count = pickedProblems(section.id, picked).length;

  const pick = (ids: string[], on: boolean) => {
    setEmpty(false);
    const others = picked.filter((x) => !ids.includes(x));
    onPick(on ? [...others, ...ids] : others);
  };
  const box = (g: Group, showCount: boolean) => (
    <label key={g.id}>
      <input type="checkbox" checked={picked.includes(g.id)} onChange={(e) => pick([g.id], e.currentTarget.checked)} />
      {g.label}
      {showCount && <span className="rnum">{g.problems.length}</span>}
    </label>
  );
  // 分類の見出し1つと、その中の分類
  const family = (label: string, inside: Group[]) => {
    const ids = inside.map((g) => g.id);
    const on = ids.filter((id) => picked.includes(id)).length;
    return (
      <div key={label}>
        <label className="rparent">
          <input
            type="checkbox"
            checked={on === ids.length}
            ref={(el) => {
              if (el) el.indeterminate = on > 0 && on < ids.length; // 一部だけ選んでいるときの印
            }}
            onChange={(e) => pick(ids, e.currentTarget.checked)}
          />
          {label}（{inside.reduce((n, g) => n + g.problems.length, 0)}）
        </label>
        <div className="rkids">{inside.map((g) => box(g, true))}</div>
      </div>
    );
  };
  const families = CATEGORY_GROUPS.map((c) => ({ label: c.label, inside: categories.filter((g) => c.categories.includes(g.label)) })).filter(
    (c) => c.inside.length,
  );

  // 「続きから」の、始めたときに選んでいたものの箇条書き。全部選んでいたら「全部」の1行にする。1つも選んでいなければ出さない
  const chosen = (label: string, groups: Group[]) => {
    const on = groups.filter((g) => resume?.picked.includes(g.id));
    if (!on.length) return null;
    return (
      <div>
        <h3>{label}</h3>
        <ul>{on.length === groups.length ? <li>全部</li> : on.map((g) => <li key={g.id}>{g.label}</li>)}</ul>
      </div>
    );
  };

  return (
    <div className="rsetup">
      {resume && (
        <section className="rlast">
          <h2>続きから</h2>
          <div className="rchosen">
            {chosen(names.setLabel, sets)}
            {chosen(names.label, categories)}
          </div>
          <button type="button" className="rresume" onClick={resume.onResume}>
            続きから（{resume.at}問目／{resume.total}問中）
          </button>
        </section>
      )}
      {review}
      <h2>{names.setLabel}を指定</h2>
      <div className="rgrid">{sets.map((g) => box(g, false))}</div>
      <h2>{names.label}を指定</h2>
      {families.length > 0 ? (
        <div className="rfamilies">{families.map((c) => family(c.label, c.inside))}</div>
      ) : (
        <div className="rgrid">{categories.map((g) => box(g, true))}</div>
      )}
      <div className="rfoot">
        <button type="button" onClick={() => pick([...sets, ...categories].map((g) => g.id), true)}>
          全てチェック
        </button>
        <button
          type="button"
          onClick={() => {
            setEmpty(false);
            onPick([]);
          }}
        >
          全て外す
        </button>
        <span className="rcount" aria-live="polite">
          {count}問
        </span>
        <button type="button" className="rstart" onClick={() => (count ? onStart() : setEmpty(true))}>
          出題開始
        </button>
      </div>
      {empty && (
        <p className="rempty" role="alert">
          出す範囲に1つ以上チェックを入れてください
        </p>
      )}
    </div>
  );
}
