// 選択肢：ふつうの一覧／表／図や式の3種類。1〜9 キーで、その番目の選択肢を押せる（data-key）
import { html } from '../lib/blocks';
import { styleOf } from '../lib/dom';
import type { Choice } from '../lib/types';

interface Props {
  choice: Choice;
  mark: (label: string) => string; // 正誤の印（ok／ng／なし）
  onChoose: (label: string) => void;
}

export default function ChoiceOptions({ choice, mark, onChoose }: Props) {
  if (choice.layout === 'table') {
    return (
      <div className="pc" style={{ overflowX: 'auto' }}>
        <table className="ctab">
          <tbody>
            <tr>
              <th />
              {choice.head.map((h, i) => (
                <th key={i} {...html(h)} />
              ))}
            </tr>
            {choice.options.map((r, i) => (
              <tr key={r.label} data-c={r.label} data-key={i + 1} className={mark(r.label)} onClick={() => onChoose(r.label)}>
                <td>{r.label}</td>
                {r.cells.map((t, i) => (
                  <td key={i} {...html(t)} />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  if (choice.layout === 'raw') {
    return (
      <ol className="pc">
        {choice.options.map((x, i) => (
          <li key={x.label} data-c={x.label} data-key={i + 1} className={mark(x.label)} style={styleOf(x.style)} onClick={() => onChoose(x.label)} {...html(x.html)} />
        ))}
      </ol>
    );
  }
  return (
    <ol className="pc">
      {choice.options.map((x, i) => (
        <li key={x.label} data-c={x.label} data-key={i + 1} className={mark(x.label)} onClick={() => onChoose(x.label)}>
          <span className="cb">{x.label}</span>
          <span className="ct" {...html(x.html)} />
        </li>
      ))}
    </ol>
  );
}
