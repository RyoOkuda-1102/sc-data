// 単語帳の一覧：分野ごとに開閉（最初は全部閉じる）
//   いちばん上に検索欄を出す。入れている間は、当たったカードだけを分野ごとに出し、当たった分野は開く（問題の一覧と同じ）
//   カードは「分野の順 → 語の五十音順」に並んでいる（データの点検で確かめている）
import { asButton } from '../lib/dom';
import { CARD_SECTION, sourceOfCard } from '../lib/notebook';
import { cardMatches, searchWords } from '../lib/search';
import type { Card } from '../lib/types';
import GroupDetails from './GroupDetails';
import { SearchBox, type Search } from './Toc';

interface Props {
  cards: Card[];
  known: Record<string, 1>;
  onOpen: (x: Card) => void;
  search: Search; // 検索欄（入れた文字は呼ぶ側が持つ。一覧を閉じて開いても残す）
}

export default function FlashcardIndex({ cards, known, onOpen, search }: Props) {
  const words = searchWords(search.query);
  const searching = words.length > 0;
  const hit = searching ? cards.filter((x) => cardMatches(x, words)) : cards;
  const groups: Record<string, Card[]> = {};
  for (const x of hit) (groups[x.group] ??= []).push(x);
  const ks = Object.keys(groups);
  return (
    <div id="index">
      {cards.length > 0 && (
        <SearchBox
          query={search.query}
          onChange={search.onChange}
          hits={searching ? hit.length : null}
          unit="語"
          placeholder={`用語・${CARD_SECTION?.fields.map((f) => f.label).join('・')}から探す`}
          label="カードを探す"
        />
      )}
      {!cards.length && <div className="sub">該当するカードなし</div>}
      {searching && cards.length > 0 && !hit.length && <p className="tocnone">見つからない</p>}
      <div className="ix">
        {ks.map((c) => (
          // 検索中は別の要素として描く（開いた状態で出す）
          <GroupDetails key={(searching ? 'search:' : '') + c} open={searching || undefined} title={c} count={groups[c].length} unit="語">
            <ul>
              {groups[c].map((x, n) => (
                <li key={n} {...asButton(() => onOpen(x))}>
                  <span>{(known[x.term] ? '✓ ' : '') + x.term}</span>
                  <span className="sub" style={{ margin: 0 }}>
                    {sourceOfCard(x).label}
                  </span>
                </li>
              ))}
            </ul>
          </GroupDetails>
        ))}
      </div>
    </div>
  );
}
