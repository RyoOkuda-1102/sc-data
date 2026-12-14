// 全体の正解率と全てリセット（答えも、間違えた問題のまとまりも消す）。その場で確かめてから消す
import { rate } from '../lib/records';
import ConfirmButton from './ConfirmButton';

export default function ScoreBar({ correct, answered, onReset }: { correct: number; answered: number; onReset: () => void }) {
  return (
    <div className="scorebar">
      <span className="ascore">
        <span className="ascoreT">
          トータル正解率 {rate(correct, answered)}（{correct}／{answered}）
        </span>
        <ConfirmButton className="areset danger" onConfirm={onReset}>
          全てリセット
        </ConfirmButton>
      </span>
    </div>
  );
}
