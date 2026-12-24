// 範囲の正解率と未回答の数の文字：「正解率 50.0%（1／2）・未回答 23問」。全部答えたら未回答は出さない
//   一覧のまとまりの見出しと、問題の画面の上の段で使う
import { isCorrect, rate } from '../lib/records';
import type { Problem } from '../lib/types';

export default function RateText({ problems, answers }: { problems: Problem[]; answers: Record<string, string> }) {
  const answered = problems.filter((p) => p.id in answers);
  const correct = answered.filter((p) => isCorrect(p.id, answers[p.id])).length;
  const left = problems.length - answered.length;
  return (
    <>
      正解率 {rate(correct, answered.length)}（{correct}／{answered.length}）{left > 0 && `・未回答 ${left}問`}
    </>
  );
}
