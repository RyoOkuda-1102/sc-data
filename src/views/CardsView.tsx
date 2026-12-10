// 単語帳：表で用語、裏で意味。分野と習得状況で絞り込める。一覧は分野ごとに開閉する
import { useEffect, useMemo, useState } from 'react';
import { plainKey } from '../lib/dom';
import { CARDS, fill, PROBLEM_BY_ID, PROBLEM_SECTIONS, SETS } from '../lib/notebook';
import { useStored } from '../lib/storage';
import type { Card, CardSection } from '../lib/types';

type Mode = 'all' | 'todo' | 'done'; // すべて／未習得／習得済
const ALL = 'すべて';
const norm = (s: string) => s.normalize('NFKC').toLowerCase().replace(/[\s・\-/_]/g, '');
// 同じ語（表記ゆれ含む）が何枚あるか
const DUP: Record<string, number> = {};
for (const x of CARDS) DUP[norm(x.term)] = (DUP[norm(x.term)] ?? 0) + 1;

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

  // キー操作：スペースで裏返す、← →で前後
  useEffect(() => {
    if (!active || ixOn) return;
    const onKey = (e: KeyboardEvent) => {
      if (!plainKey(e)) return;
      if (e.key === ' ') {
        e.preventDefault();
        setFlip((f) => !f);
      } else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });

  const total = CARDS.filter((x) => known[x.term]).length;
  const n = list.length;
  const x = list[i];

  return (
    <div className="view v-cards" hidden={!active}>
      <div className="bar">
        <button id="idx" onClick={() => setIxOn(!ixOn)}>
          {ixOn ? '← カードへ' : '一覧'}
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
        <button id="shuf" hidden={ixOn} onClick={shuffle}>
          シャッフル
        </button>
        <span className="cnt" id="cnt" hidden={ixOn}>
          {(n ? i + 1 + ' / ' + n : '0枚') + '（習得済 ' + total + ' / ' + CARDS.length + '）'}
        </span>
      </div>
      <div className="card" id="card" hidden={ixOn} onClick={(e) => !(e.target as HTMLElement).closest('a') && setFlip(!flip)}>
        {!x ? <div className="sub">該当するカードなし</div> : flip ? <Back x={x} /> : <Front x={x} known={!!known[x.term]} />}
      </div>
      {ixOn && <Index cards={pick()} known={known} onOpen={openFromIndex} />}
      <div className="nav" hidden={ixOn}>
        <button id="prev" onClick={() => step(-1)}>
          前へ
        </button>
        <button id="ng" onClick={() => mark(false)}>
          未習得
        </button>
        <button id="ok" onClick={() => mark(true)}>
          習得済
        </button>
        <button id="next" onClick={() => step(1)}>
          次へ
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

// 一覧：分野ごとに開閉（最初は全部閉じる）
function Index({ cards, known, onOpen }: { cards: Card[]; known: Record<string, 1>; onOpen: (x: Card) => void }) {
  const groups = useMemo(() => {
    const g: Record<string, Card[]> = {};
    for (const x of cards) (g[x.group] ??= []).push(x);
    for (const k in g) g[k].sort((a, b) => a.term.localeCompare(b.term, 'ja'));
    return g;
  }, [cards]);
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
                <li key={n} onClick={() => onOpen(x)}>
                  <span>
                    {(known[x.term] ? '✓ ' : '') + x.term}
                    {DUP[norm(x.term)] > 1 && (
                      <>
                        {' '}
                        <span className="dup">重複</span>
                      </>
                    )}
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
