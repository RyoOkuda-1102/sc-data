// フラッシュカード：表で用語、裏で意味。分野と習得状況で絞り込める。一覧は分野ごとに開閉する
import { useEffect, useMemo, useState } from 'react';
import { A2, B, CARDS } from './data.js';
import { load, save } from './util.js';

const KNOWN_KEY = 'sc-known'; // 習得済にした語
const CATS = ['すべて', ...new Set(CARDS.map((c) => c.c))];
const norm = (s) => String(s).normalize('NFKC').toLowerCase().replace(/[\s・\-/_]/g, '');
// 同じ語（表記ゆれ含む）が何枚あるか
const DUP = {};
for (const x of CARDS) DUP[norm(x.t)] = (DUP[norm(x.t)] || 0) + 1;

export default function CardsView({ active }) {
  const [known, setKnown] = useState(() => load(KNOWN_KEY, {}));
  const [cat, setCat] = useState('すべて');
  const [mode, setMode] = useState('all'); // all：すべて、todo：未習得、done：習得済
  const [list, setList] = useState(CARDS);
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const [ixOn, setIxOn] = useState(false);

  // 絞り込みに合うカード
  const pick = (c = cat, m = mode, k = known) =>
    CARDS.filter((x) => (c === 'すべて' || x.c === c) && (m === 'all' || (m === 'done' ? !!k[x.t] : !k[x.t])));

  const rebuild = (c, m) => {
    setCat(c);
    setMode(m);
    setList(pick(c, m));
    setI(0);
    setFlip(false);
  };
  const go = (d) => {
    if (!list.length) return;
    setI((i + d + list.length) % list.length);
    setFlip(false);
  };
  const mark = (on) => {
    const x = list[i];
    if (!x) return;
    const k = { ...known };
    if (on) k[x.t] = 1;
    else delete k[x.t];
    setKnown(k);
    save(KNOWN_KEY, k);
    go(1);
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
  const openFromIndex = (x) => {
    const l = pick();
    setList(l);
    setI(Math.max(0, l.indexOf(x)));
    setFlip(false);
    setIxOn(false);
  };

  // キー操作：スペースで裏返す、← →で前後
  useEffect(() => {
    if (!active || ixOn) return;
    const onKey = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      if (e.key === ' ') {
        e.preventDefault();
        setFlip((f) => !f);
      } else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });

  const total = CARDS.filter((x) => known[x.t]).length;
  const n = list.length;
  const x = list[i];

  return (
    <div id="cardView" hidden={!active}>
      <div className="bar">
        <button id="idx" onClick={() => setIxOn(!ixOn)}>
          {ixOn ? '← カードへ' : '一覧'}
        </button>
        <select id="cat" value={cat} onChange={(e) => rebuild(e.target.value, mode)}>
          {CATS.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select id="mode" value={mode} onChange={(e) => rebuild(cat, e.target.value)}>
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
      <div className="card" id="card" hidden={ixOn} onClick={(e) => !e.target.closest('a') && setFlip(!flip)}>
        {!n ? <div className="sub">該当するカードなし</div> : flip ? <Back x={x} /> : <Front x={x} known={known} />}
      </div>
      {ixOn && <Index cards={pick()} known={known} onOpen={openFromIndex} />}
      <div className="nav" hidden={ixOn}>
        <button id="prev" onClick={() => go(-1)}>
          前へ
        </button>
        <button id="ng" onClick={() => mark(false)}>
          未習得
        </button>
        <button id="ok" onClick={() => mark(true)}>
          習得済
        </button>
        <button id="next" onClick={() => go(1)}>
          次へ
        </button>
      </div>
    </div>
  );
}

function Front({ x, known }) {
  return (
    <>
      <div className="term">{x.t}</div>
      {x.y && <div className="sub">読み：{x.y}</div>}
      <div className="sub">
        {(x.r || '') + '　' + x.c + (known[x.t] ? '　✓習得済' : '')}
      </div>
      <div className="sub">タップで裏返す</div>
    </>
  );
}

function List({ a }) {
  return a && a.length ? (
    <ul>
      {a.map((t, n) => (
        <li key={n}>{t}</li>
      ))}
    </ul>
  ) : null;
}

// 出典がA-Ⅱの問題ならその解説へ、科目B（「R7秋 午後問1」の形）ならその問題へのリンクにする
function SrcLink({ s }) {
  const b = B.find((p) => p.exam + ' 午後問' + p.no === s);
  if (b) return <a href={'#' + b.id}>問題：{s}</a>;
  const q = A2.find((e) => e.k + ' 問' + e.no === s);
  return q ? <a href={'#' + q.id}>解説：{s}</a> : <>{s || ''}</>;
}

function Back({ x }) {
  return (
    <div className="back">
      <div className="term" style={{ fontSize: 20 }}>
        {x.t}
      </div>
      {x.y && <div className="sub">読み：{x.y}</div>}
      {x.r && <div className="sub">{x.r}</div>}
      <h3>意味</h3>
      <List a={x.m} />
      {x.p && x.p.length > 0 && (
        <>
          <h3>試験のポイント</h3>
          <List a={x.p} />
        </>
      )}
      {x.rel && x.rel.length > 0 && (
        <>
          <h3>関連</h3>
          <List a={x.rel} />
        </>
      )}
      <div className="sub">
        <SrcLink s={x.s} />
      </div>
    </div>
  );
}

// 一覧：分野ごとに開閉（最初は全部閉じる）
function Index({ cards, known, onOpen }) {
  const groups = useMemo(() => {
    const g = {};
    for (const x of cards) (g[x.c] = g[x.c] || []).push(x);
    for (const k in g) g[k].sort((a, b) => a.t.localeCompare(b.t, 'ja'));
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
                    {(known[x.t] ? '✓ ' : '') + x.t}
                    {DUP[norm(x.t)] > 1 && (
                      <>
                        {' '}
                        <span className="dup">重複</span>
                      </>
                    )}
                  </span>
                  <span className="sub" style={{ margin: 0 }}>
                    {x.s || ''}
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
