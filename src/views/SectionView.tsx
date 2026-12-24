// 区分の画面：形（layout）に応じて、すぐ正誤が出る区分か、まとめて採点する区分の画面を出す
import { useState } from 'react';
import type { Problem, ProblemSection } from '../lib/types';
import GradedSectionView from './GradedSectionView';
import InstantSectionView from './InstantSectionView';

interface Props {
  section: ProblemSection;
  active: boolean;
  problem?: Problem;
  review: boolean; // 間違えた問題のまとまりから開いたか
  random: boolean; // ランダムの出題で開いたか
}

export default function SectionView({ section, active, problem, review, random }: Props) {
  // ほかのタブを見ている間も、開いていた問題を隠したまま残す（戻ったとき、ヒントの開閉などがそのまま）
  const p = problem;
  // 一覧の検索欄に入れた文字。この画面は区分ごとに描かれたままなので、問題を開いて戻っても残る
  const [query, setQuery] = useState('');
  const search = { query, onChange: setQuery };
  return (
    <div className={'view v-' + section.layout} hidden={!active}>
      {section.layout === 'instant' ? (
        <InstantSectionView section={section} active={active} problem={p?.layout === 'instant' ? p : undefined} review={review} random={random} search={search} />
      ) : (
        <GradedSectionView section={section} problem={p?.layout === 'graded' ? p : undefined} search={search} />
      )}
    </div>
  );
}
