// 解答欄1つ分：入力欄と、採点後の「あなた／解答例／チェック／解説へ」
import type { Input } from '../lib/types';

interface Props {
  input: Input;
  value: string;
  onInput: (v: string) => void;
  graded: boolean;
  checked: boolean;
  onCheck: (v: boolean) => void;
  onGoExp?: () => void; // 解説があるときだけ「解説を見る →」を出す
}

export default function AnswerInput({ input: it, value, onInput, graded, checked, onCheck, onGoExp }: Props) {
  const common = { className: 'bin', value, disabled: graded, onChange: (e: { target: { value: string } }) => onInput(e.target.value) };
  const field =
    it.type === 'select' ? (
      <select {...common}>
        <option value="">-</option>
        {it.options?.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    ) : it.type === 'short' ? (
      <input {...common} type="text" autoComplete="off" spellCheck={false} />
    ) : (
      <textarea {...common} rows={3} spellCheck={false} />
    );
  return (
    <div className={'bi' + (graded ? (checked ? ' got' : ' miss') : '')} data-k={it.key}>
      <label className="blab">
        <span className="bkey">{it.label}</span>
        {field}
      </label>
      <div className="bres" hidden={!graded}>
        <div className="brow">
          <span className="btag">あなた</span>
          <span className="byou">{graded ? value.trim() || '（未記入）' : ''}</span>
        </div>
        <div className="brow">
          <span className="btag ok">解答例</span>
          <span className="bmodel">{it.model}</span>
        </div>
        <label className="bchk">
          <input type="checkbox" className="bok" checked={checked} onChange={(e) => onCheck(e.target.checked)} /> 要点を満たした（{it.points}点）
        </label>
        {onGoExp && (
          <button className="bgo" onClick={onGoExp}>
            解説を見る →
          </button>
        )}
      </div>
    </div>
  );
}
