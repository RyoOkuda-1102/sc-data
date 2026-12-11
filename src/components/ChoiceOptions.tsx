// 選択肢：ふつうの一覧／表／図や式の3種類。選択肢の名前に対応するキー（notebook.json の choiceKeys。例：ア → a）で押せる（data-key）
//   Tab で選んで Enter／スペースでも押せる（asButton）
import { html } from '../lib/blocks';
import { asButton, styleOf } from '../lib/dom';
import { NOTEBOOK } from '../lib/notebook';
import Kbd from './Kbd';
import type { Choice } from '../lib/types';

interface Props {
  choice: Choice;
  mark: (label: string) => string; // 正誤の印（ok／ng／なし）
  onChoose: (label: string) => void;
}

const keyOf = (label: string) => NOTEBOOK.choiceKeys?.[label];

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
            {choice.options.map((r) => (
              <tr key={r.label} data-c={r.label} data-key={keyOf(r.label)} className={mark(r.label)} {...asButton(() => onChoose(r.label))}>
                <td>
                  <span className="clabel">
                    {r.label}
                    <KeyOf label={r.label} />
                  </span>
                </td>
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
        {choice.options.map((x) => (
          <li key={x.label} data-c={x.label} data-key={keyOf(x.label)} className={mark(x.label)} style={styleOf(x.style)} {...asButton(() => onChoose(x.label))} {...html(x.html)} />
        ))}
      </ol>
    );
  }
  return (
    <ol className="pc">
      {choice.options.map((x) => (
        <li key={x.label} data-c={x.label} data-key={keyOf(x.label)} className={mark(x.label)} {...asButton(() => onChoose(x.label))}>
          <span className="clabel">
            <span className="cb">{x.label}</span>
            <KeyOf label={x.label} />
          </span>
          <span className="ct" {...html(x.html)} />
        </li>
      ))}
    </ol>
  );
}

// 選択肢を選ぶキーの表示。選択肢の名前（ア〜エ）の下に出す（図や式の形は、中身をそのまま出すので付けない）
function KeyOf({ label }: { label: string }) {
  const k = keyOf(label);
  return k ? <Kbd k={k.toUpperCase()} /> : null;
}
