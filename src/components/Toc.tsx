// 一覧：まとまり（試験回など）ごとに開閉できる。はじめは閉じていて、開いたものを覚える
//   問題ごとの印と、まとまりの見出しの右に出すもの（進み具合など）は、区分の形ごとに呼ぶ側が決める
//   review を渡すと、いちばん上に間違えた問題のまとまりを出す。中はまとまり（試験回など）ごとの小さい見出しで分ける（ここから開くと答える前の状態で開く）
//   search を渡すと、いちばん上に検索欄を出す。入れている間は、当たった問題だけをまとまりごとに出し、
//     当たったまとまりは開く（開閉は覚えない）。間違えた問題のまとまりは隠す（同じ問題が試験回のまとまりに出るため）
import type { ReactNode, SyntheticEvent } from 'react';
import { asButton } from '../lib/dom';
import { fill, groupBySet, SETS } from '../lib/notebook';
import { go, reviewHash } from '../lib/route';
import { matches, searchWords } from '../lib/search';
import { useStored } from '../lib/storage';
import ConfirmButton from './ConfirmButton';
import GroupDetails from './GroupDetails';
import type { Problem, ProblemSection, QuestionSet } from '../lib/types';

/** 問題の行の右に出す印（✓・点数など）。null なら出さない */
export type Mark = { text: string; cls: string } | null;

interface Props {
  section: ProblemSection;
  mark: (p: Problem) => Mark;
  progress?: (set: QuestionSet, problems: Problem[]) => ReactNode; // まとまりの見出しの右に出すもの
  review?: { label: string; problems: Problem[]; onReset: () => void };
  open?: Record<string, 0 | 1>; // まとまりの開閉を固定する（使い方の図用。渡したときは開閉を覚えない）
  search?: Search; // 検索欄（入れた文字は呼ぶ側が持つ。問題を開いて戻っても残す）
}

/** 一覧の検索欄に入れた文字と、変えるときの関数 */
export type Search = { query: string; onChange: (query: string) => void };

export const REVIEW_KEY = '__review'; // 間違えた問題のまとまりの開閉を覚えるキー

export default function Toc({ section, mark, progress, review, open: fixedOpen, search }: Props) {
  const [stored, setStored] = useStored<Record<string, 0 | 1>>(`${section.id}:toc`, {});
  const words = searchWords(search?.query ?? '');
  const searching = words.length > 0;
  const open = fixedOpen ?? stored;
  const setOpen = (v: Record<string, 0 | 1>) => !fixedOpen && !searching && setStored(v);
  const all = groupBySet(section.id);
  if (!all.length) return <p className="sub">まだ解説なし</p>;
  const groups = searching
    ? all.map(([set, ps]) => [set, ps.filter((p) => matches(p, words))] as const).filter(([, ps]) => ps.length)
    : all;
  const hits = groups.reduce((n, [, ps]) => n + ps.length, 0);
  const allOf = Object.fromEntries(all.map(([set, ps]) => [set.id, ps]));
  const label = (p: Problem) => fill(SETS[p.set].listLabel ?? section.listLabel, { no: p.no, title: p.title });

  const toggle = (id: string) => (e: SyntheticEvent<HTMLDetailsElement>) => setOpen({ ...open, [id]: e.currentTarget.open ? 1 : 0 });
  const row = (p: Problem, hash: string, text: string, m: Mark) => (
    <li key={hash} data-id={p.id} {...asButton(() => go(hash))}>
      <span>{text}</span>
      {m && <span className={'mark ' + m.cls}>{m.text}</span>}
    </li>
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
      {searching && hits === 0 && <p className="tocnone">見つからない</p>}
      {review && !searching && (
        <GroupDetails
          className="review"
          open={!!open[REVIEW_KEY]}
          onToggle={toggle(REVIEW_KEY)}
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
          {groups
            .map(([set]) => [set, review.problems.filter((p) => p.set === set.id)] as const)
            .filter(([, ps]) => ps.length)
            .map(([set, ps]) => (
              <div key={set.id} className="rvset">
                <div className="rvhead">
                  {set.label}（{ps.length}問）
                </div>
                <ul>{ps.map((p) => row(p, reviewHash(p), label(p), null))}</ul>
              </div>
            ))}
        </GroupDetails>
      )}
      {groups.map(([set, problems]) => (
        // 検索中は別の要素として描く（開いた状態で出し、閉じても覚えない）
        <GroupDetails
          key={(searching ? 'search:' : '') + set.id}
          open={searching || !!open[set.id]}
          onToggle={toggle(set.id)}
          title={set.label}
          count={problems.length}
          unit="問"
          extra={progress?.(set, allOf[set.id]) /* 検索中も、正解率・リセットはまとまりの全部の問題で */}
        >
          <ul>{problems.map((p) => row(p, p.id, label(p), mark(p)))}</ul>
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
