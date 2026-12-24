// すぐ正誤が出る区分：問題を開いていなければ全体の正解率と一覧、開いていればその問題
//   一覧の並べ方（まとまりごと・分類ごと）は区分ごとに覚える。前後の問題も、その並びで移る
//   ランダム：選んだ範囲の問題を、ばらばらの順に答える前の状態で出す。答えると、その問題の記録を新しい答えに書き換える（記録は1つのまま）
//     今の出題（始めたときの範囲・並び・今回答えたもの・最後に開いた問題）は、1つの記録として区分ごとに覚えて同期する。始めるたびに新しくする
//   記録（答え・間違えた問題・閉じた解説・開いたヒント）の決まりは lib/records.ts
import { useEffect } from 'react';
import RateText from '../components/RateText';
import ScoreBar from '../components/ScoreBar';
import Toc, { ResetButton, type Grouping, type Mark, type Search } from '../components/Toc';
import InstantProblem from '../layouts/InstantProblem';
import { groupProblems, groupsOf, neighbors, pickedProblems, PROBLEM_BY_ID, shuffled } from '../lib/notebook';
import { isCorrect, useInstantRecords, type InstantRecords } from '../lib/records';
import { go, randomHash, reviewHash } from '../lib/route';
import { useStored } from '../lib/storage';
import type { ListView, Problem, ProblemSection, RandomRun } from '../lib/types';

const NO_ANSWERS: Record<string, string> = {};

interface Props {
  section: ProblemSection;
  active: boolean; // この区分のタブを見ているか
  problem?: Extract<Problem, { layout: 'instant' }>;
  review: boolean; // 間違えた問題のまとまりから開いたか
  random: boolean; // ランダムの出題で開いたか
  search: Search; // 一覧の検索欄
}

export default function InstantSectionView({ section, active, problem: p, review, random, search }: Props) {
  const rec = useInstantRecords(section.id);
  const [stored, setBy] = useStored<ListView>(`${section.id}:groupBy`, 'set');
  const [picked, setPicked] = useStored<string[]>(`${section.id}:picked`, []); // ランダムに出す範囲（チェックを入れたグループ）
  const [run, setRun] = useStored<RandomRun | null>(`${section.id}:randomRun`, null); // ランダムの今の出題（まだ始めていなければ null）
  const randomAnswers = run?.answers ?? NO_ANSWERS;
  const view = section.byCategory ? stored : 'set';
  const by = view === 'random' ? 'set' : view; // 前後の問題と、間違えた問題の並びの分け方
  const start = () => {
    const list = shuffled(pickedProblems(section.id, picked));
    setRun({ startedAt: Date.now(), picked, order: list.map((x) => x.id), answers: {}, at: list[0].id });
    go(randomHash(list[0]));
  };
  const randomList = (run?.order ?? []).map((id) => PROBLEM_BY_ID[id]).filter(Boolean); // ランダムに出す問題（出す順）。問題が消えていれば飛ばす
  // 続きから：最後に開いていた問題を、やめたときの状態（答えていれば答えと解説が出た状態）のまま開く
  const openedId = random ? p?.id : undefined;
  useEffect(() => {
    // 問題を移っただけでは同期を送らない（次に答えたとき・タブを離れるときに一緒に送る）
    if (run && openedId && openedId !== run.at && run.order.includes(openedId)) setRun({ ...run, at: openedId }, true);
  }, [openedId]);
  const resumeAt = Math.max(0, randomList.findIndex((x) => x.id === run?.at));
  const resume = run && randomList.length
    ? { at: resumeAt + 1, total: randomList.length, picked: run.picked, onResume: () => go(randomHash(randomList[resumeAt])) }
    : undefined; // まだ一度も始めていない
  const grouping: Grouping = { by: view, onChange: setBy, picked, onPick: setPicked, onStart: start, resume };

  if (!p) {
    // 一覧を見たときに、「不正解」から解き直して正解した問題を並びから外し、並びから開いた画面の答えを消す
    //   （描く途中で記録を直す形。直したあと React がすぐ描き直す。外すものが無ければ何もしない）
    if (active) rec.removeSolved();
    return <InstantList section={section} rec={rec} search={search} grouping={grouping} />;
  }

  // 開いた元の範囲の問題と、そこでの答え：ランダムは今回の出題、間違えた問題の並びは今回の解き直し、ふつうは同じまとまり・分類（一覧の並べ方に合わせる）
  const scope: { problems: Problem[]; answers: Record<string, string> } = random
    ? { problems: randomList, answers: randomAnswers }
    : review
      ? { problems: groupProblems(rec.wrong.map((id) => PROBLEM_BY_ID[id]), by).flatMap((g) => g.problems), answers: rec.reviewAnswers }
      : { problems: groupsOf(section.id, by).find((g) => g.problems.includes(p))?.problems ?? [], answers: rec.answers };

  // 前後は一覧と同じ並びで移る。間違えた問題の並びから開いたとき・ランダムの出題では、その並びで移る
  const nav = () => {
    if (!review && !random) return neighbors(p, by);
    const list = scope.problems;
    const hash = random ? randomHash : reviewHash;
    const i = list.indexOf(p);
    const at = (j: number) => (i >= 0 && list[j] ? hash(list[j]) : '');
    return { prev: at(i - 1), next: at(i + 1) };
  };

  const answered = !random || p.id in randomAnswers; // ランダムで今回まだ答えていなければ、前の記録があっても答える前の状態で出す
  const answer = (label: string) => {
    rec.answer(p.id, label, review);
    if (!random) return;
    if (run) setRun({ ...run, answers: { ...run.answers, [p.id]: label } });
    if (p.id in rec.closed) rec.toggleExplanation(p.id, true); // 前に閉じた解説も、答え直したら開いておく
  };
  const retry = () => {
    if (review) return rec.clearReview(p.id);
    rec.clear([p.id]);
    if (random && run) setRun({ ...run, answers: Object.fromEntries(Object.entries(run.answers).filter(([id]) => id !== p.id)) });
  };

  return (
    <InstantProblem
      key={(review ? 'review:' : random ? `random${run?.startedAt}:` : '') + p.id}
      p={p}
      section={section}
      saved={review ? rec.reviewAnswers[p.id] : random ? randomAnswers[p.id] : rec.answers[p.id]}
      savedClosed={!review && p.id in rec.closed}
      savedHintOpen={answered && p.id in (review ? rec.reviewHint : rec.hint)}
      nav={nav()}
      rate={<RateText {...scope} />}
      onAnswer={answer}
      onRetry={retry}
      onExplanationToggle={(open) => !review && rec.toggleExplanation(p.id, open)}
      onHintToggle={(open) => rec.toggleHint(p.id, open, review)}
    />
  );
}

/**
 * 一覧：全体の正解率と、まとまりごとの問題（印・正解率・リセット）
 *   open を渡すと、まとまりの開閉をその値で固定する（使い方の図用）。search を渡したときだけ検索欄を、grouping を渡したときだけ並べ方の切り替えを出す
 */
export function InstantList({
  section,
  rec,
  open,
  search,
  grouping,
}: {
  section: ProblemSection;
  rec: InstantRecords;
  open?: Record<string, 0 | 1>;
  search?: Search;
  grouping?: Grouping;
}) {
  const total = rec.score(Object.keys(rec.answers));
  const mark = (x: Problem): Mark =>
    !(x.id in rec.answers) ? null : isCorrect(x.id, rec.answers[x.id]) ? { text: '✓', cls: 'ok' } : { text: '✗', cls: 'ng' };
  // まとまりの見出しの右：正解率・未回答の数（全部答えたら出さない）とリセット
  const progress = (problems: Problem[]) => (
    <span className="prog">
      <RateText problems={problems} answers={rec.answers} />
      <ResetButton onReset={() => rec.clear(problems.map((x) => x.id))} />
    </span>
  );
  return (
    <>
      <ScoreBar correct={total.correct} answered={total.answered} onReset={rec.resetAll} />
      <Toc
        section={section}
        mark={mark}
        progress={progress}
        open={open}
        search={search}
        grouping={grouping}
        review={section.review ? { label: section.review, problems: rec.wrong.map((id) => PROBLEM_BY_ID[id]), onReset: rec.clearWrong } : undefined}
      />
    </>
  );
}
