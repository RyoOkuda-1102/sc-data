// 単語帳：カードに用語、押すと答え（設定の fields の項目）を表示・非表示。分野と習得状況で絞り込める。一覧は分野ごとに開閉する
//   スペースで答え（設定の fields の項目）を表示・非表示、← →で前後、Esc で一覧の出し入れ、S でシャッフル（data-key。lib/keys.ts）
import { useEffect, useState } from 'react';
import Flashcard from '../components/Flashcard';
import FlashcardIndex from '../components/FlashcardIndex';
import Kbd from '../components/Kbd';
import { CARDS } from '../lib/notebook';
import { OPEN_CARD } from '../lib/route';
import { useStored } from '../lib/storage';
import type { Card, CardSection } from '../lib/types';

type Mode = 'all' | 'todo' | 'done'; // すべて／未習得／習得済
const ALL = 'すべて';

export default function CardsView({ section, active }: { section: CardSection; active: boolean }) {
  const [known, setKnown] = useStored<Record<string, 1>>(`${section.id}:known`, {});
  const [cat, setCat] = useState(ALL);
  const [mode, setMode] = useState<Mode>('all');
  const [list, setList] = useState(CARDS);
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const [ixOn, setIxOn] = useState(false);
  const [query, setQuery] = useState(''); // 一覧の検索欄に入れた文字

  // 絞り込みに合うカード
  const pick = (c = cat, m = mode) =>
    CARDS.filter((x) => (c === ALL || x.group === c) && (m === 'all' || (m === 'done') === !!known[x.term]));

  const rebuild = (c: string, m: Mode) => {
    setCat(c);
    setMode(m);
    setList(pick(c, m));
    setI(0);
    setFlip(false);
  };
  const step = (d: number) => {
    if (!list.length) return;
    setI((i + d + list.length) % list.length);
    setFlip(false);
  };
  const mark = (on: boolean) => {
    const x = list[i];
    if (!x) return;
    const k = { ...known };
    if (on) k[x.term] = 1;
    else delete k[x.term];
    setKnown(k);
    step(1);
  };
  const shuffle = () => {
    const a = list.slice();
    for (let n = a.length - 1; n > 0; n--) {
      const r = Math.floor(Math.random() * (n + 1));
      [a[n], a[r]] = [a[r], a[n]];
    }
    setList(a);
    setI(0);
    setFlip(false);
  };
  const openFromIndex = (x: Card) => {
    const l = pick();
    setList(l);
    setI(Math.max(0, l.indexOf(x)));
    setFlip(false);
    setIxOn(false);
  };

  // 関連の語などから「このカードを開く」と言われたら、答えつきで開く（今の絞り込みに無ければ、絞り込みを外す）
  useEffect(() => {
    const open = (e: Event) => {
      const term = (e as CustomEvent<string>).detail;
      let l = list;
      if (!l.some((c) => c.term === term)) {
        l = CARDS;
        setCat(ALL);
        setMode('all');
        setList(l);
      }
      setI(Math.max(0, l.findIndex((c) => c.term === term)));
      setFlip(true);
      setIxOn(false);
    };
    addEventListener(OPEN_CARD, open);
    return () => removeEventListener(OPEN_CARD, open);
  }, [list]);

  const total = CARDS.filter((x) => known[x.term]).length;
  const n = list.length;
  const x = list[i];

  return (
    <div className="view v-cards" hidden={!active}>
      <div className="bar">
        <button id="idx" data-key="Escape" onClick={() => setIxOn(!ixOn)}>
          {ixOn ? 'カードに戻る' : '一覧'}
          <Kbd k="Esc" />
        </button>
        <select id="cat" value={cat} onChange={(e) => rebuild(e.target.value, mode)}>
          {[ALL, ...section.groups].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select id="mode" value={mode} onChange={(e) => rebuild(cat, e.target.value as Mode)}>
          <option value="all">すべて</option>
          <option value="todo">未習得</option>
          <option value="done">習得済</option>
        </select>
        <button id="shuf" data-key="s" hidden={ixOn} onClick={shuffle}>
          シャッフル
          <Kbd k="S" />
        </button>
        <span className="cnt" id="cnt" hidden={ixOn}>
          {(n ? i + 1 + ' / ' + n : '0枚') + '（習得済 ' + total + ' / ' + CARDS.length + '）'}
        </span>
      </div>
      <Flashcard card={x} shown={flip} hidden={ixOn} onToggle={() => setFlip(!flip)} />
      <div className="khint" hidden={ixOn}>
        答えを表示・非表示<Kbd k="Space" />
      </div>
      {ixOn && <FlashcardIndex cards={pick()} known={known} onOpen={openFromIndex} search={{ query, onChange: setQuery }} />}
      <div className="nav" hidden={ixOn}>
        <button id="prev" data-key="ArrowLeft" onClick={() => step(-1)}>
          前へ<Kbd k="←" />
        </button>
        <button id="ng" data-key="x" onClick={() => mark(false)}>
          未習得<Kbd k="X" />
        </button>
        <button id="ok" data-key="o" onClick={() => mark(true)}>
          習得済<Kbd k="O" />
        </button>
        <button id="next" data-key="ArrowRight" onClick={() => step(1)}>
          次へ<Kbd k="→" />
        </button>
      </div>
    </div>
  );
}
