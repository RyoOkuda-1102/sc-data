// 選択肢：ふつうの一覧／表／図や式の3種類
//   ふつうの一覧と表：左端の名前（ア〜エ）を押すと答える。文章を押すと取消線を付け外しする（消去法用。答えたあとも使える）
//   図や式：中身をそのまま出すので、どこを押しても答える（取消線は無し）
//   答えるのは、選択肢の名前に対応するキー（notebook.json の choiceKeys。例：ア → a）でもできる（data-key）
//   Tab で名前に移って Enter／スペースでも答えられる（asButton）
import { html } from '../lib/blocks';
import { asButton, styleOf } from '../lib/dom';
import { NOTEBOOK } from '../lib/notebook';
import type { Choice } from '../lib/types';
import Kbd from './Kbd';

interface Props {
  choice: Choice;
  mark: (label: string) => string; // 正誤の印（ok／ng／なし）
  struck: Record<string, 1>; // 取消線を付けた選択肢
  done: boolean; // 答えたあとか（答えたあとは、答える場所を押せない形にする）
  onChoose: (label: string) => void;
  onStrike: (label: string) => void;
}

const keyOf = (label: string) => NOTEBOOK.choiceKeys?.[label];

export default function ChoiceOptions({ choice, mark, struck, done, onChoose, onStrike }: Props) {
  // 見た目の名前（style.css の「選択肢」）：形の名前 ＋ 正誤（ok／ng）＋ 取消線（struck）
  const cls = (base: string, label: string) => [base, mark(label), struck[label] ? 'struck' : ''].filter(Boolean).join(' ');
  // 答える場所（左端の名前）。答えたあとは、押せる形（カーソル・Tab・キー）にしない
  const answerProps = (label: string) => (done ? { 'aria-disabled': true } : { 'data-key': keyOf(label), ...asButton(() => onChoose(label)) });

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
              <tr key={r.label} data-c={r.label} className={cls('', r.label)}>
                <td className="canswer" {...answerProps(r.label)}>
                  <span className="clabel">
                    <span className="cb">{r.label}</span>
                    <KeyOf label={r.label} />
                  </span>
                </td>
                {r.cells.map((t, i) => (
                  <td key={i} className="ctext" onClick={() => onStrike(r.label)} {...html(t)} />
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
          <li key={x.label} data-c={x.label} className={cls('craw', x.label)} style={styleOf(x.style)} {...answerProps(x.label)} {...html(x.html)} />
        ))}
      </ol>
    );
  }
  return (
    <ol className="pc">
      {choice.options.map((x) => (
        <li key={x.label} data-c={x.label} className={cls('copt', x.label)}>
          <span className="clabel canswer" {...answerProps(x.label)}>
            <span className="cb">{x.label}</span>
            <KeyOf label={x.label} />
          </span>
          <span className="ct ctext" onClick={() => onStrike(x.label)} {...html(x.html)} />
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
