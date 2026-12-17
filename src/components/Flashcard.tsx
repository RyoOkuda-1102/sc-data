// 単語帳のカード1枚：押す（またはスペース）と、答え（設定の fields の項目）の表示・非表示が入れ替わる（data-key。lib/keys.ts）
//   入れ替えは単語帳だけの働き。カードの見た目は TermCard
import { asButton } from '../lib/dom';
import type { Card } from '../lib/types';
import TermCard from './TermCard';

interface Props {
  card?: Card; // 絞り込みに合うカードがなければ undefined
  shown: boolean; // 答えを表示しているか
  hidden: boolean;
  onToggle: () => void;
}

export default function Flashcard({ card, shown, hidden, onToggle }: Props) {
  const button = { id: 'card', 'data-key': ' ', hidden, ...asButton(onToggle) };
  if (!card)
    return (
      <div {...button} className="tcard card">
        <div className="sub">該当するカードなし</div>
      </div>
    );
  return <TermCard {...button} className="card" card={card} detail={shown} />;
}
