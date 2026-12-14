// 確かめてから実行するボタン（ブラウザの確認の窓は使わない）
//   押すと、その場で「消しますか？［消す］［やめる］」に変わる。［消す］のときだけ onConfirm
//   やめる：［やめる］、Esc、ほかの場所を押す（フォーカスが外れる）。出た直後は［やめる］を選んでおき、Enter の連打で消えないようにする
//   見出し（<summary>）の中に置いても、押して見出しが開け閉めされないようにしている
import { useState, type ReactNode } from 'react';

interface Props {
  className: string;
  children: ReactNode;
  onConfirm: () => void;
  disabled?: boolean;
  dataKey?: string;
}

export default function ConfirmButton({ className, children, onConfirm, disabled, dataKey }: Props) {
  const [asking, setAsking] = useState(false);
  // 見出しの開け閉めや、外側の押す操作に伝えない
  const stop = (e: { preventDefault: () => void; stopPropagation: () => void }) => {
    e.preventDefault();
    e.stopPropagation();
  };

  if (!asking) {
    return (
      <button
        className={className}
        disabled={disabled}
        data-key={dataKey}
        onClick={(e) => {
          stop(e);
          setAsking(true);
        }}
      >
        {children}
      </button>
    );
  }
  return (
    <span
      className="confirm"
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return;
        stop(e); // lib/keys.ts の Esc（一覧へ）にも伝えない
        setAsking(false);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setAsking(false);
      }}
    >
      <span className="cfq">消しますか？</span>
      <button
        className="cfyes danger"
        onClick={(e) => {
          stop(e);
          setAsking(false);
          onConfirm();
        }}
      >
        消す
      </button>
      <button
        className="cfno"
        autoFocus
        onClick={(e) => {
          stop(e);
          setAsking(false);
        }}
      >
        やめる
      </button>
    </span>
  );
}
