// 正答率の表示とリセット
export default function ScoreBar({ result, onReset }: { result: Record<string, 0 | 1>; onReset: () => void }) {
  const vals = Object.values(result);
  const n = vals.length;
  const c = vals.filter((x) => x === 1).length;
  return (
    <div className="scorebar">
      <span className="ascore">
        <span className="ascoreT">
          正解数 {c} / {n} 問中　正答率 {n ? ((c / n) * 100).toFixed(1) + '%' : '-'}
        </span>
        <button className="areset" onClick={onReset}>
          リセット
        </button>
      </span>
    </div>
  );
}
