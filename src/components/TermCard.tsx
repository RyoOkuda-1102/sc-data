// 用語のカード1枚：枠の中に用語。detail のときだけ、設定（単語帳の区分の fields）の項目を見出し付きで並べ、最後に出典を出す
//   タップで出し入れするのは単語帳（Flashcard）だけの働き。この部品はタップのことを知らない
//   入れ物の div に付けるもの（className・hidden・onClick など）はそのまま渡せる
import type { ComponentProps } from 'react';
import { CARD_SECTION, sourceOfCard } from '../lib/notebook';
import { openCard } from '../lib/route';
import { findCard } from '../lib/search';
import type { Card, CardField, ListItem } from '../lib/types';

interface Props extends ComponentProps<'div'> {
  card: Card;
  detail: boolean; // 設定の項目（と出典）を出すか
  source?: boolean; // 出典を出すか（ヒントでは出さない）
}

export default function TermCard({ card, detail, source = true, className, ...div }: Props) {
  const src = sourceOfCard(card);
  return (
    <div {...div} className={'tcard' + (className ? ' ' + className : '')}>
      <div className="term">{card.term}</div>
      {detail && (
        <>
          {CARD_SECTION?.fields.map((f) => <Field key={f.key} field={f} card={card} />)}
          {source && <div className="sub">{src.href ? <a href={src.href}>{src.link}</a> : src.label}</div>}
        </>
      )}
    </div>
  );
}

/** 小見出しと中身（1行・箇条書き・カードへのリンクの箇条書き）。中身がなければ何も出さない */
function Field({ field, card }: { field: CardField; card: Card }) {
  if (field.type === 'text') {
    const v = card[field.key];
    return v ? (
      <>
        <h3>{field.label}</h3>
        <p>{v}</p>
      </>
    ) : null;
  }
  if (field.type === 'links') {
    const words = card[field.key];
    return words.length ? (
      <>
        <h3>{field.label}</h3>
        <ul>
          {words.map((t, n) => (
            <li key={n}>
              <CardLink word={t} />
            </li>
          ))}
        </ul>
      </>
    ) : null;
  }
  const items = card[field.key];
  return items.length ? (
    <>
      <h3>{field.label}</h3>
      <Items items={items} />
    </>
  ) : null;
}

/** 箇条書き。下の段を持つ項目は、その下に入れ子の箇条書きを出す */
function Items({ items }: { items: ListItem[] }) {
  return (
    <ul>
      {items.map((t, n) =>
        typeof t === 'string' ? (
          <li key={n}>{t}</li>
        ) : (
          <li key={n}>
            {t.text}
            <Items items={t.items} />
          </li>
        ),
      )}
    </ul>
  );
}

/** 語を押すと、その語のカードへ飛ぶ。カードは表示するときに語の名前で探す。見つからなければ文字だけ */
function CardLink({ word }: { word: string }) {
  const target = findCard(word);
  if (!target || !CARD_SECTION) return <>{word}</>;
  return (
    <a
      href={'#' + CARD_SECTION.id}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation(); // 単語帳のカードの「押すと答えを出し入れ」を起こさない
        openCard(target.term);
      }}
    >
      {word}
    </a>
  );
}
