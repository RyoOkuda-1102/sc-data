// 区分の画面：形（layout）に応じて、すぐ正誤が出る区分か、まとめて採点する区分の画面を出す
import type { Problem, ProblemSection } from '../lib/types';
import GradedSectionView from './GradedSectionView';
import InstantSectionView from './InstantSectionView';

interface Props {
  section: ProblemSection;
  active: boolean;
  problem?: Problem;
  review: boolean; // 間違えた問題のまとまりから開いたか
}

export default function SectionView({ section, active, problem, review }: Props) {
  const p = active ? problem : undefined;
  return (
    <div className={'view v-' + section.layout} hidden={!active}>
      {section.layout === 'instant' ? (
        <InstantSectionView section={section} active={active} problem={p?.layout === 'instant' ? p : undefined} review={review} />
      ) : (
        <GradedSectionView section={section} problem={p?.layout === 'graded' ? p : undefined} />
      )}
    </div>
  );
}
