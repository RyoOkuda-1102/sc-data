// すぐ正誤が出る区分：問題を開いていなければ全体の正解率と一覧、開いていればその問題
//   記録（答え・間違えた問題・閉じた解説・開いたヒント）の決まりは lib/records.ts
import ScoreBar from '../components/ScoreBar';
import Toc, { ResetButton, type Mark, type Search } from '../components/Toc';
import InstantProblem from '../layouts/InstantProblem';
import { neighbors, PROBLEM_BY_ID } from '../lib/notebook';
import { isCorrect, rate, useInstantRecords, type InstantRecords } from '../lib/records';
import { reviewHash } from '../lib/route';
import type { Problem, ProblemSection, QuestionSet } from '../lib/types';

interface Props {
  section: ProblemSection;
  active: boolean; // この区分のタブを見ているか
  problem?: Extract<Problem, { layout: 'instant' }>;
  review: boolean; // 間違えた問題のまとまりから開いたか
  search: Search; // 一覧の検索欄
}

export default function InstantSectionView({ section, active, problem: p, review, search }: Props) {
  const rec = useInstantRecords(section.id);

  if (!p) {
    // 一覧を見たときに、「不正解」から解き直して正解した問題を並びから外し、並びから開いた画面の答えを消す
    //   （描く途中で記録を直す形。直したあと React がすぐ描き直す。外すものが無ければ何もしない）
    if (active) rec.removeSolved();
    return <InstantList section={section} rec={rec} search={search} />;
  }

  // 間違えた問題の並びから開いたときは、前後もその並びで移る
  const nav = () => {
    if (!review) return neighbors(p);
    const i = rec.wrong.indexOf(p.id);
    const at = (j: number) => (i >= 0 && rec.wrong[j] ? reviewHash(PROBLEM_BY_ID[rec.wrong[j]]) : '');
    return { prev: at(i - 1), next: at(i + 1) };
  };

  return (
    <InstantProblem
      key={(review ? 'review:' : '') + p.id}
      p={p}
      section={section}
      saved={review ? rec.reviewAnswers[p.id] : rec.answers[p.id]}
      savedClosed={!review && p.id in rec.closed}
      savedHintOpen={p.id in (review ? rec.reviewHint : rec.hint)}
      nav={nav()}
      onAnswer={(label) => rec.answer(p.id, label, review)}
      onRetry={() => (review ? rec.clearReview(p.id) : rec.clear([p.id]))}
      onExplanationToggle={(open) => !review && rec.toggleExplanation(p.id, open)}
      onHintToggle={(open) => rec.toggleHint(p.id, open, review)}
    />
  );
}

/**
 * 一覧：全体の正解率と、まとまりごとの問題（印・正解率・リセット）
 *   open を渡すと、まとまりの開閉をその値で固定する（使い方の図用）。search を渡したときだけ検索欄を出す
 */
export function InstantList({
  section,
  rec,
  open,
  search,
}: {
  section: ProblemSection;
  rec: InstantRecords;
  open?: Record<string, 0 | 1>;
  search?: Search;
}) {
  const total = rec.score(Object.keys(rec.answers));
  const mark = (x: Problem): Mark =>
    !(x.id in rec.answers) ? null : isCorrect(x.id, rec.answers[x.id]) ? { text: '✓', cls: 'ok' } : { text: '✗', cls: 'ng' };
  // まとまりの見出しの右：正解率・未回答の数（全部答えたら出さない）とリセット
  const progress = (_set: QuestionSet, problems: Problem[]) => {
    const s = rec.score(problems.map((x) => x.id));
    const left = problems.length - s.answered;
    return (
      <span className="prog">
        正解率 {rate(s.correct, s.answered)}（{s.correct}／{s.answered}）{left > 0 && `・未回答 ${left}問`}
        <ResetButton onReset={() => rec.clear(problems.map((x) => x.id))} />
      </span>
    );
  };
  return (
    <>
      <ScoreBar correct={total.correct} answered={total.answered} onReset={rec.resetAll} />
      <Toc
        section={section}
        mark={mark}
        progress={progress}
        open={open}
        search={search}
        review={section.review ? { label: section.review, problems: rec.wrong.map((id) => PROBLEM_BY_ID[id]), onReset: rec.clearWrong } : undefined}
      />
    </>
  );
}
