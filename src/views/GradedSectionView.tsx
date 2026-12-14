// まとめて採点する区分：問題を開いていなければ一覧（問題ごとの点数）、開いていればその問題
import Toc, { type Mark, type Search } from '../components/Toc';
import GradedProblem from '../layouts/GradedProblem';
import { loadGraded } from '../lib/records';
import type { Problem, ProblemSection } from '../lib/types';

interface Props {
  section: ProblemSection;
  problem?: Extract<Problem, { layout: 'graded' }>;
  search: Search; // 一覧の検索欄
}

export default function GradedSectionView({ section, problem: p, search }: Props) {
  if (p) return <GradedProblem key={p.id} p={p} section={section} />;

  const graded = loadGraded(section.id);
  const mark = (x: Problem): Mark => {
    const g = graded[x.id];
    return g ? { text: `${g.score}／${g.total}点`, cls: 'done' } : null;
  };
  return <Toc section={section} mark={mark} search={search} />;
}
