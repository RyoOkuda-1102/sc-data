// 単語帳：表で用語、裏で意味。分野と習得状況で絞り込める。一覧は分野ごとに開閉する
//   スペースで裏返す、← →で前後、Esc で一覧の出し入れ、S でシャッフル（data-key。lib/keys.ts）
import { useState } from 'react';
import { CARDS, fill, PROBLEM_BY_ID, PROBLEM_SECTIONS, SETS } from '../lib/notebook';
import Kbd from '../components/Kbd';
import { asButton } from '../lib/dom';
import { useStored } from '../lib/storage';
import type { Card, CardSection } from '../lib/types';

type Mode = 'all' | 'todo' | 'done'; // すべて／未習得／習得済
const ALL = 'すべて';

/** 出典の表示とリンク先（区分の cardSource の書き方で作る） */
function sourceOf(x: Card): { label: string; link?: string; href?: string } {
  const p = PROBLEM_BY_ID[x.from[0]];
  const fmt = PROBLEM_SECTIONS.find((s) => s.id === p?.section)?.cardSource;
  if (!p || !fmt) return { label: x.from[0] ?? '' };
  const label = fill(fmt.label, { set: SETS[p.set].label, no: p.no });
  return { label, link: fill(fmt.link, { label }), href: '#' + p.id };
}

export default function CardsView({ section, active }: { section: CardSection; active: boolean }) {
  const [known, setKnown] = useStored<Record<string, 1>>(`${section.id}:known`, {});
  const [cat, setCat] = useState(ALL);
  const [mode, setMode] = useState<Mode>('all');
  const [list, setList] = useState(CARDS);
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const [ixOn, setIxOn] = useState(false);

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
      <div
        className="card"
        id="card"
        data-key=" "
        hidden={ixOn}
        {...asButton(() => setFlip(!flip))}
      >
        {!x ? <div className="sub">該当するカードなし</div> : flip ? <Back x={x} /> : <Front x={x} known={!!known[x.term]} />}
      </div>
      <div className="khint" hidden={ixOn}>
        カードを裏返す<Kbd k="Space" />
      </div>
      {ixOn && <Index cards={pick()} known={known} onOpen={openFromIndex} />}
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

function Front({ x, known }: { x: Card; known: boolean }) {
  return (
    <>
      <div className="term">{x.term}</div>
      {x.reading && <div className="sub">読み：{x.reading}</div>}
      <div className="sub">{(x.gloss || '') + '　' + x.group + (known ? '　✓習得済' : '')}</div>
      <div className="sub">タップで裏返す</div>
    </>
  );
}

function List({ a, title }: { a: string[]; title: string }) {
  return a.length ? (
    <>
      <h3>{title}</h3>
      <ul>
        {a.map((t, n) => (
          <li key={n}>{t}</li>
        ))}
      </ul>
    </>
  ) : null;
}

function Back({ x }: { x: Card }) {
  const src = sourceOf(x);
  return (
    <div className="back">
      <div className="term" style={{ fontSize: 20 }}>
        {x.term}
      </div>
      {x.reading && <div className="sub">読み：{x.reading}</div>}
      {x.gloss && <div className="sub">{x.gloss}</div>}
      <List a={x.meaning} title="意味" />
      <List a={x.points} title="試験のポイント" />
      <List a={x.related} title="関連" />
      <div className="sub">{src.href ? <a href={src.href}>{src.link}</a> : src.label}</div>
    </div>
  );
}

// 一覧：分野ごとに開閉（最初は全部閉じる）。カードは「分野の順 → 語の五十音順」に並んでいる（データの点検で確かめている）
function Index({ cards, known, onOpen }: { cards: Card[]; known: Record<string, 1>; onOpen: (x: Card) => void }) {
  const groups: Record<string, Card[]> = {};
  for (const x of cards) (groups[x.group] ??= []).push(x);
  const ks = Object.keys(groups);
  return (
    <div id="index">
      {!ks.length && <div className="sub">該当するカードなし</div>}
      <div className="ix">
        {ks.map((c) => (
          <details key={c}>
            <summary>
              {c}（{groups[c].length}語）
            </summary>
            <ul>
              {groups[c].map((x, n) => (
                <li key={n} {...asButton(() => onOpen(x))}>
                  <span>
                    {(known[x.term] ? '✓ ' : '') + x.term}
                  </span>
                  <span className="sub" style={{ margin: 0 }}>
                    {sourceOf(x).label}
                  </span>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </div>
  );
}
