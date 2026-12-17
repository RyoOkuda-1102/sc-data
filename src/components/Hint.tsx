// ヒント：開け閉めできる囲み。H キーでも開け閉めできる（data-key。lib/keys.ts）
//   開閉は呼ぶ側が持つ（open・onToggle。問題ごとに保存する）
//   上にデータの部品（問題の要点など）、下に見出し（区分の cardsTitle）と、問題の cards のカードを順に並べる（項目はいつも表示。出典は出さない）
import { html } from '../lib/blocks';
import { CARD_BY_TERM } from '../lib/notebook';
import type { Block, Html } from '../lib/types';
import Blocks from './Blocks';
import Kbd from './Kbd';
import TermCard from './TermCard';

interface Props {
  hint: { title: Html; blocks: Block[] };
  cards: string[]; // 問題に紐づくカード（用語の名前。基礎から順）
  cardsTitle?: string; // カードの上の見出し（区分の cardsTitle）。無ければ見出しを出さない
  open: boolean;
  onToggle: (open: boolean) => void;
}

export default function Hint({ hint, cards, cardsTitle, open, onToggle }: Props) {
  return (
    <details className="hint" open={open} onToggle={(e) => e.currentTarget.open !== open && onToggle(e.currentTarget.open)}>
      <summary data-key="h">
        <span style={{ display: 'contents' }} {...html(hint.title)} />
        <Kbd k="H" />
      </summary>
      <Blocks style={{ display: 'contents' }} blocks={hint.blocks} />
      {cards.length > 0 && (
        <>
          {cardsTitle && <h2>{cardsTitle}</h2>}
          {cards.map((t) => (
            <TermCard key={t} card={CARD_BY_TERM[t]} detail source={false} />
          ))}
        </>
      )}
    </details>
  );
}
