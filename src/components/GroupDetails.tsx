// 開け閉めできるまとまり：見出しは「名前（数＋単位）」と、その右に出すもの（進み具合・リセットなど）
//   問題の一覧（試験回・間違えた問題）と、単語帳の一覧（分野）で使う
import type { ReactNode, SyntheticEvent } from 'react';

interface Props {
  title: ReactNode;
  count: number;
  unit: string; // 問・語
  extra?: ReactNode; // 見出しの右に出すもの
  className?: string;
  open?: boolean; // 渡さなければ、開閉は要素に任せる
  onToggle?: (e: SyntheticEvent<HTMLDetailsElement>) => void;
  children: ReactNode;
}

export default function GroupDetails({ title, count, unit, extra, className, open, onToggle, children }: Props) {
  return (
    <details className={className} open={open} onToggle={onToggle}>
      <summary>
        {title}（{count}
        {unit}）{extra}
      </summary>
      {children}
    </details>
  );
}
