// 解いた記録（ブラウザに保存する）と、正解率の書き方
//   すぐ正誤が出る区分（instant）
//   - 答え（<区分>:answers）：問題ごとに選んだ選択肢。開き直すと答えた状態で出る
//   - 間違えた問題（<区分>:wrong）：間違えた順の id（出すときは一覧と同じ並び）。正解したとき、そのまとまりのリセット、全てリセットで外れる
//   - 外す予定の問題（<区分>:solved）：間違えた問題の並びから開いて正解した id。一覧に戻ったときにまとめて外す
//     （並びをたどっている間は並びを動かさず、前後に行き来できるようにする）
//   - 解説を閉じた問題（<区分>:closed）：答えを消すまで閉じたままにする
//   - ヒントを開いた問題（<区分>:hint）：答えを消すまで開いたままにする
//   - 並びから開いた画面の答え（<区分>:reviewAnswers）とヒントを開いた問題（<区分>:reviewHint）：
//     元の問題の記録とは別に持つ。並びの前後へ移って戻ると、答えた状態・ヒントを開いた状態で出る
//     （一覧に戻ったとき・もう一度解くとき・並びのリセット・全てリセットで消す）
//   まとめて採点する区分（graded）
//   - 採点の結果（<区分>:graded）：問題ごとの「要点を満たした」のチェックと点数
import { PROBLEM_BY_ID, PROBLEMS } from './notebook';
import { load, useStored } from './storage';
import type { GradedResult } from './types';

/** 選んだ答えが正解か */
export function isCorrect(id: string, label: string): boolean {
  const p = PROBLEM_BY_ID[id];
  return p?.layout === 'instant' && p.choice.answer === label;
}

/** 正解率の書き方（答えが無ければ「-」） */
export function rate(correct: number, answered: number): string {
  return answered ? ((correct / answered) * 100).toFixed(1) + '%' : '-';
}

/** すぐ正誤が出る区分の記録（保存してあるもの） */
export interface InstantState {
  answers: Record<string, string>;
  wrong: string[];
  closed: Record<string, 1>;
  hint: Record<string, 1>;
  solved: string[];
  reviewAnswers: Record<string, string>;
  reviewHint: Record<string, 1>;
}

type Setters = { [K in keyof InstantState as `set${Capitalize<K>}`]: (v: InstantState[K]) => void };

/** すぐ正誤が出る区分の記録と、その変え方（ブラウザに保存する） */
export function useInstantRecords(section: string) {
  const [answers, setAnswers] = useStored<Record<string, string>>(`${section}:answers`, {});
  const [wrong, setWrong] = useStored<string[]>(`${section}:wrong`, []);
  const [closed, setClosed] = useStored<Record<string, 1>>(`${section}:closed`, {});
  const [hint, setHint] = useStored<Record<string, 1>>(`${section}:hint`, {});
  const [solved, setSolved] = useStored<string[]>(`${section}:solved`, []);
  const [reviewAnswers, setReviewAnswers] = useStored<Record<string, string>>(`${section}:reviewAnswers`, {});
  const [reviewHint, setReviewHint] = useStored<Record<string, 1>>(`${section}:reviewHint`, {});
  return instantRecords(
    { answers, wrong, closed, hint, solved, reviewAnswers, reviewHint },
    { setAnswers, setWrong, setClosed, setHint, setSolved, setReviewAnswers, setReviewHint },
  );
}

/** 見本の記録（使い方の図用）。変えても何も起きない */
export function sampleInstantRecords(answers: Record<string, string>, wrong: string[]) {
  const ignore = () => {};
  return instantRecords(
    { answers, wrong, closed: {}, hint: {}, solved: [], reviewAnswers: {}, reviewHint: {} },
    {
      setAnswers: ignore,
      setWrong: ignore,
      setClosed: ignore,
      setHint: ignore,
      setSolved: ignore,
      setReviewAnswers: ignore,
      setReviewHint: ignore,
    },
  );
}

export type InstantRecords = ReturnType<typeof instantRecords>;

/** 記録の決まり（保存のしかたとは切り離してある） */
function instantRecords(
  state: InstantState,
  { setAnswers, setWrong, setClosed, setHint, setSolved, setReviewAnswers, setReviewHint }: Setters,
) {
  const { answers, wrong: wrongAll, closed, hint, solved, reviewAnswers, reviewHint } = state;

  // 並びから開いた画面の答えとヒントの記録を消す
  const dropReview = (ids: string[]) => {
    if (ids.some((id) => id in reviewAnswers)) {
      const next = { ...reviewAnswers };
      for (const id of ids) delete next[id];
      setReviewAnswers(next);
    }
    if (ids.some((id) => id in reviewHint)) {
      const next = { ...reviewHint };
      for (const id of ids) delete next[id];
      setReviewHint(next);
    }
  };

  // 答えを消す（もう一度解く・リセット）。解説を閉じたこと・ヒントを開いたことも忘れる。間違えた問題の並びは変えない
  const clear = (ids: string[]) => {
    const next = { ...answers };
    const nextClosed = { ...closed };
    const nextHint = { ...hint };
    for (const id of ids) {
      delete next[id];
      delete nextClosed[id];
      delete nextHint[id];
    }
    setAnswers(next);
    setClosed(nextClosed);
    setHint(nextHint);
  };

  return {
    answers,
    wrong: PROBLEMS.filter((p) => wrongAll.includes(p.id)).map((p) => p.id), // 一覧と同じ並び（まとまり順、その中は番号順）。問題が消えていれば出さない
    closed,
    hint,
    reviewAnswers,
    reviewHint,
    /** ids のうち、答えた数と正解の数 */
    score(ids: string[]) {
      const answered = ids.filter((id) => id in answers && PROBLEM_BY_ID[id]);
      return { answered: answered.length, correct: answered.filter((id) => isCorrect(id, answers[id])).length };
    },
    /**
     * 答えたとき
     *   ふつうの画面：答えを残す。正解なら間違えた問題の並びからすぐ外し、不正解なら（まだ無ければ）並びの最後に足す
     *   並びから開いた画面：答えは元の問題とは別に残す（元の問題は変えない）。正解なら外す予定にし、不正解なら外す予定を取り消す
     */
    answer(id: string, label: string, fromReview: boolean) {
      const ok = isCorrect(id, label);
      const notSolved = solved.filter((x) => x !== id);
      if (fromReview) {
        setReviewAnswers({ ...reviewAnswers, [id]: label });
        setSolved(ok ? [...notSolved, id] : notSolved);
        return;
      }
      setAnswers({ ...answers, [id]: label });
      if (ok) {
        setWrong(wrongAll.filter((x) => x !== id));
        setSolved(notSolved);
        dropReview([id]);
      } else if (!wrongAll.includes(id)) setWrong([...wrongAll, id]);
    },
    /**
     * 一覧に戻ったとき
     *   正解した問題（外す予定の問題）：間違えた問題の並びからまとめて外す
     *   並びから開いた画面の答えとヒントの記録：不正解のままの問題も含めて全部消す（次に開くと答える前の状態で解き直せる）
     *   （描く途中で呼ばれるので、変えるものが無ければ何もしない）
     */
    removeSolved() {
      if (solved.length) {
        setWrong(wrongAll.filter((x) => !solved.includes(x)));
        setSolved([]);
      }
      dropReview([...Object.keys(reviewAnswers), ...Object.keys(reviewHint)]);
    },
    clear,
    /** 並びから開いた画面で、もう一度解く：その答えを消し、外す予定も取り消す */
    clearReview(id: string) {
      dropReview([id]);
      setSolved(solved.filter((x) => x !== id));
    },
    clearWrong() {
      setWrong([]);
      setSolved([]);
      setReviewAnswers({});
      setReviewHint({});
    },
    /** 全てリセット：答えも、間違えた問題の並びも消す */
    resetAll() {
      clear(Object.keys(answers));
      setWrong([]);
      setSolved([]);
      setReviewAnswers({});
      setReviewHint({});
    },
    toggleExplanation(id: string, open: boolean) {
      const next = { ...closed };
      if (open) delete next[id];
      else next[id] = 1;
      setClosed(next);
    },
    toggleHint(id: string, open: boolean, fromReview: boolean) {
      const next = { ...(fromReview ? reviewHint : hint) };
      if (open) next[id] = 1;
      else delete next[id];
      (fromReview ? setReviewHint : setHint)(next);
    },
  };
}

/** まとめて採点する区分の、採点の結果 */
export const gradedKey = (section: string) => `${section}:graded`;

export function loadGraded(section: string): Record<string, GradedResult> {
  return load<Record<string, GradedResult>>(gradedKey(section), {});
}
