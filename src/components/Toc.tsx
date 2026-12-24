// 一覧：まとまり（試験回など）ごとに開閉できる。はじめは閉じていて、開いたものを覚える
//   grouping を渡すと、検索欄の下に切り替え（まとまりごと・分類ごと・ランダム）を出す。同じ問題を並べ替えるだけで、記録は変わらない
//     ランダムを選んでいる間は、一覧の代わりに、出す範囲を選ぶ画面（RandomSetup.tsx）を出す。検索している間は、まとまりごとの一覧で出す
//   問題ごとの印と、まとまりの見出しの右に出すもの（進み具合など）は、区分の形ごとに呼ぶ側が決める
//   review を渡すと、いちばん上に間違えた問題のまとまりを出す。中は一覧と同じ分け方（試験回・分類）の小さい見出しで分ける（ここから開くと答える前の状態で開く）。ランダムの画面にも出す
//   search を渡すと、いちばん上に検索欄を出す。入れている間は、当たった問題だけをまとまりごとに出し、
//     当たったまとまりは開く（開閉は覚えない）。間違えた問題のまとまりは隠す（同じ問題がほかのまとまりに出るため）
import type { ReactNode, SyntheticEvent } from 'react';
import { asButton } from '../lib/dom';
import { fill, groupProblems, groupsOf, SETS } from '../lib/notebook';
import { go, reviewHash } from '../lib/route';
import { matches, searchWords } from '../lib/search';
import { useStored } from '../lib/storage';
import ConfirmButton from './ConfirmButton';
import GroupDetails from './GroupDetails';
import RandomSetup, { type Resume } from './RandomSetup';
import type { ListView, Problem, ProblemSection } from '../lib/types';

/** 問題の行の右に出す印（✓・点数など）。null なら出さない */
export type Mark = { text: string; cls: string } | null;

interface Props {
  section: ProblemSection;
  mark: (p: Problem) => Mark;
  progress?: (problems: Problem[]) => ReactNode; // まとまりの見出しの右に出すもの
  review?: { label: string; problems: Problem[]; onReset: () => void };
  open?: Record<string, 0 | 1>; // まとまりの開閉を固定する（使い方の図用。渡したときは開閉を覚えない）
  search?: Search; // 検索欄（入れた文字は呼ぶ側が持つ。問題を開いて戻っても残す）
  grouping?: Grouping; // 並べ方の切り替え（区分に byCategory があるときだけ出す。渡さなければまとまりごと）
}

/** 一覧の検索欄に入れた文字と、変えるときの関数 */
export type Search = { query: string; onChange: (query: string) => void };

/** 一覧の並べ方と、ランダムに出す範囲。変えるときの関数 */
export interface Grouping {
  by: ListView;
  onChange: (by: ListView) => void;
  picked: string[]; // ランダムに出す範囲（チェックを入れたグループの id）
  onPick: (picked: string[]) => void;
  onStart: () => void; // ランダムの出題を始める
  resume?: Resume; // 途中でやめたランダムの出題の続き
}

export const REVIEW_KEY = '__review'; // 間違えた問題のまとまりの開閉を覚えるキー
const RANDOM_REVIEW_KEY = '__reviewRandom'; // 同じまとまりを、ランダムの画面に出したときの開閉
const RANDOM_LABEL = 'ランダム';

export default function Toc({ section, mark, progress, review, open: fixedOpen, search, grouping }: Props) {
  const [stored, setStored] = useStored<Record<string, 0 | 1>>(`${section.id}:toc`, {});
  const words = searchWords(search?.query ?? '');
  const searching = words.length > 0;
  const open = fixedOpen ?? stored;
  const setOpen = (v: Record<string, 0 | 1>) => !fixedOpen && !searching && setStored(v);
  const view = (section.byCategory && grouping?.by) || 'set';
  const setup = view === 'random' && !searching; // ランダムに出す範囲を選ぶ画面を出すか
  const by = view === 'random' ? 'set' : view;
  const all = groupsOf(section.id, by);
  if (!all.length) return <p className="sub">まだ解説なし</p>;
  const groups = searching
    ? all.map((g) => ({ ...g, problems: g.problems.filter((p) => matches(p, words)) })).filter((g) => g.problems.length)
    : all;
  const hits = groups.reduce((n, g) => n + g.problems.length, 0);
  const allOf = Object.fromEntries(all.map((g) => [g.id, g.problems]));
  // 分類ごとに並べたときは、どの回の問題か分かるように書く
  const template = (p: Problem) => (by === 'category' && section.byCategory?.listLabel) || (SETS[p.set].listLabel ?? section.listLabel);
  const label = (p: Problem) => fill(template(p), { set: SETS[p.set].label, no: p.no, title: p.title });

  const toggle = (id: string) => (e: SyntheticEvent<HTMLDetailsElement>) => setOpen({ ...open, [id]: e.currentTarget.open ? 1 : 0 });
  const row = (p: Problem, hash: string, text: string, m: Mark) => (
    <li key={hash} data-id={p.id} {...asButton(() => go(hash))}>
      <span>{text}</span>
      {m && <span className={'mark ' + m.cls}>{m.text}</span>}
    </li>
  );

  // 間違えた問題のまとまり。ランダムの画面では、範囲を選ぶ場所が下がりすぎないよう、開閉を別に覚える（はじめは閉じている）
  const reviewKey = setup ? RANDOM_REVIEW_KEY : REVIEW_KEY;
  const reviewGroup = review && !searching && (
    <GroupDetails
      className="review"
      open={!!open[reviewKey]}
      onToggle={toggle(reviewKey)}
      title={review.label}
      count={review.problems.length}
      unit="問"
      extra={
        <span className="prog">
          <ResetButton onReset={review.onReset} />
        </span>
      }
    >
      {review.problems.length === 0 && (
        <ul>
          <li className="empty">間違えた問題がここに入ります。正解したら消えます。</li>
        </ul>
      )}
      {groupProblems(review.problems, by).map((g) => (
        <div key={g.id} className="rvset">
          <div className="rvhead">
            {g.label}（{g.problems.length}問）
          </div>
          <ul>{g.problems.map((p) => row(p, reviewHash(p), label(p), null))}</ul>
        </div>
      ))}
    </GroupDetails>
  );

  return (
    <div className="toc">
      {search && (
        <SearchBox
          query={search.query}
          onChange={search.onChange}
          hits={searching ? hits : null}
          unit="問"
          placeholder="用語・問題文・解説から探す"
          label="問題を探す"
        />
      )}
      {section.byCategory && grouping && (
        <div className="tocby" role="group" aria-label="一覧の並べ方">
          {(['set', 'category', 'random'] as const).map((k) => (
            <button key={k} type="button" aria-pressed={view === k} onClick={() => grouping.onChange(k)}>
              {k === 'set' ? section.byCategory!.setLabel : k === 'category' ? section.byCategory!.label : RANDOM_LABEL}
            </button>
          ))}
        </div>
      )}
      {searching && hits === 0 && <p className="tocnone">見つからない</p>}
      {setup && <RandomSetup section={section} picked={grouping!.picked} onPick={grouping!.onPick} onStart={grouping!.onStart} resume={grouping!.resume} review={reviewGroup} />}
      {!setup && reviewGroup}
      {!setup && groups.map((g) => (
        // 検索中は別の要素として描く（開いた状態で出し、閉じても覚えない）
        <GroupDetails
          key={(searching ? 'search:' : '') + g.id}
          open={searching || !!open[g.id]}
          onToggle={toggle(g.id)}
          title={g.label}
          count={g.problems.length}
          unit="問"
          extra={progress?.(allOf[g.id]) /* 検索中も、正解率・リセットはまとまりの全部の問題で */}
        >
          <ul>{g.problems.map((p) => row(p, p.id, label(p), mark(p)))}</ul>
        </GroupDetails>
      ))}
    </div>
  );
}

/** 検索欄：入れた文字・当たった数（探していないときは null）・消すボタン。問題の一覧と単語帳の一覧で使う */
export function SearchBox({
  query,
  onChange,
  hits,
  unit,
  placeholder,
  label,
}: {
  query: string;
  onChange: (q: string) => void;
  hits: number | null;
  unit: string; // 当たった数の単位（問・語）
  placeholder: string;
  label: string; // 読み上げ用の名前
}) {
  return (
    <div className="tocsearch">
      <span className="tocfield">
        {/* 虫眼鏡：欄の中の左端に、薄い色で置く（押せない飾り） */}
        <svg className="tocicon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
          <line x1="15.5" y1="15.5" x2="21" y2="21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <input
        type="text"
        value={query}
        placeholder={placeholder}
        aria-label={label}
        onChange={(e) => onChange(e.currentTarget.value)}
        />
      </span>
      {query && (
        <button type="button" className="tocclear" aria-label="検索を消す" onClick={() => onChange('')}>
          ×
        </button>
      )}
      {hits !== null && (
        <span className="tochits">
          {hits}
          {unit}
        </span>
      )}
    </div>
  );
}

/** まとまりの見出しの中のリセット。その場で確かめてから消す。押しても見出しの開閉はしない */
export function ResetButton({ onReset }: { onReset: () => void }) {
  return (
    <ConfirmButton className="treset" onConfirm={onReset}>
      リセット
    </ConfirmButton>
  );
}
