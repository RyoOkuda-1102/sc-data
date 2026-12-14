// 一覧：まとまり（試験回など）ごとに開閉できる。はじめは閉じていて、開いたものを覚える
//   問題ごとの印と、まとまりの見出しの右に出すもの（進み具合など）は、区分の形ごとに呼ぶ側が決める
//   review を渡すと、いちばん上に間違えた問題のまとまりを出す。中はまとまり（試験回など）ごとの小さい見出しで分ける（ここから開くと答える前の状態で開く）
import type { ReactNode, SyntheticEvent } from 'react';
import { asButton } from '../lib/dom';
import { fill, groupBySet, SETS } from '../lib/notebook';
import { go, reviewHash } from '../lib/route';
import { useStored } from '../lib/storage';
import ConfirmButton from './ConfirmButton';
import type { Problem, ProblemSection, QuestionSet } from '../lib/types';

/** 問題の行の右に出す印（✓・点数など）。null なら出さない */
export type Mark = { text: string; cls: string } | null;

interface Props {
  section: ProblemSection;
  mark: (p: Problem) => Mark;
  progress?: (set: QuestionSet, problems: Problem[]) => ReactNode; // まとまりの見出しの右に出すもの
  review?: { label: string; problems: Problem[]; onReset: () => void };
  open?: Record<string, 0 | 1>; // まとまりの開閉を固定する（使い方の図用。渡したときは開閉を覚えない）
}

export const REVIEW_KEY = '__review'; // 間違えた問題のまとまりの開閉を覚えるキー

export default function Toc({ section, mark, progress, review, open: fixedOpen }: Props) {
  const [stored, setStored] = useStored<Record<string, 0 | 1>>(`${section.id}:toc`, {});
  const open = fixedOpen ?? stored;
  const setOpen = (v: Record<string, 0 | 1>) => !fixedOpen && setStored(v);
  const groups = groupBySet(section.id);
  if (!groups.length) return <p className="sub">まだ解説なし</p>;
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
      {review && (
        <details className="review" open={!!open[REVIEW_KEY]} onToggle={toggle(REVIEW_KEY)}>
          <summary>
            {review.label}（{review.problems.length}問）
            <span className="prog">
              <ResetButton onReset={review.onReset} />
            </span>
          </summary>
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
        </details>
      )}
      {groups.map(([set, problems]) => (
        <details key={set.id} open={!!open[set.id]} onToggle={toggle(set.id)}>
          <summary>
            {set.label}（{problems.length}問）
            {progress?.(set, problems)}
          </summary>
          <ul>{problems.map((p) => row(p, p.id, label(p), mark(p)))}</ul>
        </details>
      ))}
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
