// 問題の画面の「もう一度解く」。R キーでも押せる（data-key。lib/keys.ts）
//   confirm を付けると、その場で確かめてから実行する（書いた答えが消えるとき）
import ConfirmButton from './ConfirmButton';
import Kbd from './Kbd';

interface Props {
  disabled: boolean;
  onRetry: () => void;
  confirm?: boolean;
}

export default function RetryButton({ disabled, onRetry, confirm }: Props) {
  const label = (
    <>
      もう一度解く<Kbd k="R" />
    </>
  );
  return confirm ? (
    <ConfirmButton className="retry" dataKey="r" disabled={disabled} onConfirm={onRetry}>
      {label}
    </ConfirmButton>
  ) : (
    <button className="retry" data-key="r" disabled={disabled} onClick={onRetry}>
      {label}
    </button>
  );
}
