// 全体の正解率と全てリセット（答えも、間違えた問題のまとまりも消す）
//   review：間違えた問題のまとまりの名前（区分に無ければ渡さない）
import { rate } from '../lib/records';

export default function ScoreBar({ correct, answered, review, onReset }: { correct: number; answered: number; review?: string; onReset: () => void }) {
  const message = review ? `全ての答えと「${review}」のまとまりを消します。よろしいですか？` : '全ての答えを消します。よろしいですか？';
  return (
    <div className="scorebar">
      <span className="ascore">
        <span className="ascoreT">
          トータル正解率 {rate(correct, answered)}（{correct}／{answered}）
        </span>
        <button className="areset" onClick={() => confirm(message) && onReset()}>
          全てリセット
        </button>
      </span>
    </div>
  );
}
