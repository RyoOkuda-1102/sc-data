// 科目B：問題の一覧と、問題文・解答欄・採点・詳しい解説の画面
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { B, B_EXAMS, B_ORDER } from './data.js';
import { load, narrow, save, syncTabHeight } from './util.js';

const ANS_KEY = 'sc-b-ans'; // 解答欄に書いた内容（問題ごと）

export default function BView({ active, hash }) {
  const p = active ? B.find((x) => x.id === hash) : null;

  useEffect(() => {
    document.body.classList.toggle('bopen', !!p);
  }, [p]);

  return (
    <div id="bView" hidden={!active}>
      {!p && <Toc />}
      {p && <Problem key={p.id} p={p} active={active} />}
    </div>
  );
}

// 一覧：試験回ごと（最初から開いている）
function Toc() {
  const groups = {};
  for (const x of B_ORDER) (groups[x.exam] = groups[x.exam] || []).push(x);
  const go = (id) => (location.hash = id);
  return (
    <div id="btoc" className="toc">
      {B_EXAMS.filter((e) => groups[e]).map((e) => (
        <details key={e} data-k={'b' + e} open>
          <summary>
            {e}（{groups[e].length}問）
          </summary>
          <ul>
            {groups[e].map((x) => (
              <li key={x.id} tabIndex={0} data-id={x.id} onClick={() => go(x.id)} onKeyDown={(ev) => ev.key === 'Enter' && go(x.id)}>
                <span>
                  問{x.no}　{x.title}
                </span>
                <span className="sub" style={{ margin: 0 }}>
                  →
                </span>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  );
}

// 採点で比べるときに、全角半角・空白・句読点・引用符の違いをそろえる
function bNorm(s) {
  return String(s || '')
    .normalize('NFKC')
    .replace(/[“”″]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[\s。．.、，,]/g, '')
    .toLowerCase();
}

// 設問の見出し（例：「設問2(4) e」）を解説用に作る
function labels(p) {
  const lab = {};
  let top = '';
  for (const g of p.questions) {
    if (g.head.startsWith('設問')) top = g.head;
    for (const it of g.items) {
      let l = it.label;
      if (l.startsWith('設問')) {
        /* そのまま */
      } else if (g.head.startsWith('(')) l = top + g.head + (it.label === g.head ? '' : ' ' + it.label);
      else l = top + ' ' + l;
      lab[it.k] = l;
    }
  }
  return lab;
}

function Problem({ p, active }) {
  const items = p.questions.flatMap((g) => g.items);
  const total = items.reduce((s, it) => s + it.pts, 0);
  const [ans, setAns] = useState(() => load(ANS_KEY, {})[p.id] || {});
  const [graded, setGraded] = useState(false);
  const [checked, setChecked] = useState({}); // 「要点を満たした」のチェック
  const [open, setOpen] = useState(false); // スマホで解答欄を開いているか
  const [tab, setTab] = useState('q'); // 'q'：問題文、'e'：解説
  const [flash, setFlash] = useState(null);
  const bodyRef = useRef(null);
  const panelRef = useRef(null);
  const contRef = useRef(null);
  const lab = labels(p);

  // 前後の問題：同じ試験回の中だけ
  const same = B_ORDER.filter((x) => x.exam === p.exam);
  const i = same.indexOf(p);
  const prev = i > 0 ? same[i - 1].id : '';
  const next = i >= 0 && i < same.length - 1 ? same[i + 1].id : '';

  const write = (k, v) => {
    const nextAns = { ...ans, [k]: v };
    setAns(nextAns);
    const all = load(ANS_KEY, {});
    all[p.id] = nextAns;
    save(ANS_KEY, all);
  };

  // 採点：記号・単語の問題は自動で〇、記述は解答例と見比べて自分でチェックする
  const grade = () => {
    const c = {};
    for (const it of items) {
      const v = ans[it.k] || '';
      c[it.k] = !!v.trim() && it.accept.some((a) => bNorm(a) === bNorm(v));
    }
    setChecked(c);
    setGraded(true);
    setOpen(true);
    showTab(p.exp ? 'e' : 'q');
    requestAnimationFrame(() => {
      const el = narrow() ? contRef.current : panelRef.current;
      if (el) el.scrollTop = 0;
    });
  };
  const retry = () => {
    const all = load(ANS_KEY, {});
    all[p.id] = {};
    save(ANS_KEY, all);
    setAns({});
    setGraded(false);
    setChecked({});
    setOpen(false);
    showTab('q');
    if (panelRef.current) panelRef.current.scrollTop = 0;
  };
  const showTab = (v) => {
    setTab(v);
    bodyRef.current?.scrollTo(0, 0);
  };
  // 「解説を見る →」：解説タブに切り替えて、その設問の解説へ移る
  const goExp = (k) => {
    setTab('e');
    setFlash(k);
    requestAnimationFrame(() => {
      document.getElementById(p.id + '-x-' + k)?.scrollIntoView({ block: 'start' });
    });
    setTimeout(() => setFlash(null), 1200);
    if (narrow()) setOpen(false);
  };

  // スマホでは解答欄が下に重なるので、その高さ分だけ本文の下に余白を足す
  useLayoutEffect(() => {
    const pad = () => {
      syncTabHeight();
      if (!bodyRef.current || !panelRef.current) return;
      bodyRef.current.style.paddingBottom = narrow() ? panelRef.current.offsetHeight + 16 + 'px' : '';
    };
    pad();
    addEventListener('resize', pad);
    return () => removeEventListener('resize', pad);
  });

  useEffect(() => {
    bodyRef.current?.scrollTo(0, 0);
  }, []);

  // キー操作：← →で前後の問題
  useEffect(() => {
    if (!active) return;
    const onKey = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      if (e.key === 'ArrowLeft' && prev) {
        e.preventDefault();
        location.hash = prev;
      }
      if (e.key === 'ArrowRight' && next) {
        e.preventDefault();
        location.hash = next;
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });

  const filled = items.filter((it) => (ans[it.k] || '').trim()).length;
  const score = items.reduce((s, it) => s + (checked[it.k] ? it.pts : 0), 0);
  const toggleHead = () => narrow() && setOpen(!open);

  return (
    <section className="bq" id={p.id}>
      <div className="bhd">
        <button className="bback" onClick={() => (location.hash = 'b')}>
          ← 一覧
        </button>
        <div className="bht">
          <h1 className="bh1">{p.src.replace('情報処理安全確保支援士', '').trim()}</h1>
        </div>
        <span className="bnav">
          <button className="bprev" disabled={!prev} onClick={() => prev && (location.hash = prev)}>
            ← 前<span className="lg">の問題</span>
          </button>
          <button className="bnext" disabled={!next} onClick={() => next && (location.hash = next)}>
            次<span className="lg">の問題</span> →
          </button>
        </span>
      </div>
      <div className="bgrid">
        <div className="bbody" ref={bodyRef}>
          {p.exp ? (
            <>
              <div className="btabs" hidden={!graded}>
                <button className={'btab' + (tab === 'q' ? ' on' : '')} data-v="q" onClick={() => showTab('q')}>
                  問題文
                </button>
                <button className={'btab' + (tab === 'e' ? ' on' : '')} data-v="e" onClick={() => showTab('e')}>
                  解説
                </button>
              </div>
              <div className="btxt" hidden={tab !== 'q'} dangerouslySetInnerHTML={{ __html: p.body }} />
              <div className="bexp" hidden={tab !== 'e'}>
                <Explanation p={p} lab={lab} flash={flash} />
              </div>
            </>
          ) : (
            <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: p.body }} />
          )}
        </div>
        <aside
          className={'bpanel' + (graded ? ' graded' : '') + (open ? ' open' : '')}
          data-total={total}
          ref={panelRef}
        >
          <div
            className="bhead"
            role="button"
            tabIndex={0}
            onClick={toggleHead}
            onKeyDown={(e) => e.key === 'Enter' && toggleHead()}
          >
            <b>設問と解答欄</b>
            <span className="bprog">
              {filled}／{items.length}問 記入
            </span>
            <span className="barrow" aria-hidden="true" />
          </div>
          <div className="bcont" ref={contRef}>
            <div className="bsum" hidden={!graded}>
              <div className="bscore">{graded ? `自己採点　${score}／${total}点` : ''}</div>
              <div className="bnote">{p.pointNote}</div>
              <h3>出題趣旨（要約）</h3>
              <ul>
                {p.shushi.map((t, n) => (
                  <li key={n}>{t}</li>
                ))}
              </ul>
              <div className="bcm">{p.overall}</div>
              <button className="bretry" onClick={retry}>
                もう一度解く
              </button>
            </div>
            {p.questions.map((g, gi) => (
              <div key={gi} className={'bg' + (g.head.startsWith('設問') ? ' btop' : '')}>
                <div className="bgh">
                  <b>{g.head}</b>　<span style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: g.prompt }} />
                </div>
                {g.items.map((it) => (
                  <Item
                    key={it.k}
                    it={it}
                    value={ans[it.k] || ''}
                    onInput={(v) => write(it.k, v)}
                    graded={graded}
                    checked={!!checked[it.k]}
                    onCheck={(v) => setChecked({ ...checked, [it.k]: v })}
                    hasExp={!!p.exp}
                    onGoExp={() => goExp(it.k)}
                  />
                ))}
              </div>
            ))}
            <button className="bgrade" onClick={grade}>
              採点＋解説を見る
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
}

// 解答欄1つ分：入力欄と、採点後の「あなた／解答例／チェック／解説へ」
function Item({ it, value, onInput, graded, checked, onCheck, hasExp, onGoExp }) {
  let input;
  if (it.type === 'select') {
    input = (
      <select className="bin" value={value} disabled={graded} onChange={(e) => onInput(e.target.value)}>
        <option value="">-</option>
        {it.options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    );
  } else if (it.type === 'short') {
    input = (
      <input
        className="bin"
        type="text"
        autoComplete="off"
        spellCheck={false}
        value={value}
        disabled={graded}
        onChange={(e) => onInput(e.target.value)}
      />
    );
  } else {
    input = (
      <textarea className="bin" rows={3} spellCheck={false} value={value} disabled={graded} onChange={(e) => onInput(e.target.value)} />
    );
  }
  const cls = 'bi' + (graded ? (checked ? ' got' : ' miss') : '');
  return (
    <div className={cls} data-k={it.k} data-pts={it.pts}>
      <label className="blab">
        <span className="bkey">{it.label}</span>
        {input}
      </label>
      <div className="bres" hidden={!graded}>
        <div className="brow">
          <span className="btag">あなた</span>
          <span className="byou">{graded ? value.trim() || '（未記入）' : ''}</span>
        </div>
        <div className="brow">
          <span className="btag ok">解答例</span>
          <span className="bmodel">{it.model}</span>
        </div>
        <label className="bchk">
          <input type="checkbox" className="bok" checked={checked} onChange={(e) => onCheck(e.target.checked)} /> 要点を満たした（{it.pts}点）
        </label>
        {hasExp ? (
          <button className="bgo" data-k={it.k} onClick={onGoExp}>
            解説を見る →
          </button>
        ) : (
          <>
            <div className="bex">
              <b>解説</b>
              <ul>
                {it.expl.map((t, n) => (
                  <li key={n}>{t}</li>
                ))}
              </ul>
            </div>
            {it.comment && <div className="bcm">{it.comment}</div>}
          </>
        )}
      </div>
    </div>
  );
}

// 詳しい解説：はじめに → 設問ごとのまとまり（各解答の解説＋講評の要約）
const PARTS = [
  ['reason', '根拠', 'xr'],
  ['think', '考え方', 'xt'],
  ['must', '外せない要素', 'xe'],
  ['wrong', 'よくある誤答', 'xw'],
];
function Explanation({ p, lab, flash }) {
  const models = Object.fromEntries(p.questions.flatMap((g) => g.items).map((it) => [it.k, it.model]));
  const H = (s) => ({ __html: s });
  return (
    <>
      <div className="xintro">
        {p.exp.intro.map((t, n) => (
          <p key={n} dangerouslySetInnerHTML={H(t)} />
        ))}
      </div>
      {p.exp.groups.map((g, gi) => (
        <section className="xg" key={gi}>
          <h3 dangerouslySetInnerHTML={H(g.title)} />
          {g.keys.map((k) => {
            const x = p.exp.items[k];
            return (
              <div className={'xi' + (flash === k ? ' flash' : '')} id={`${p.id}-x-${k}`} key={k}>
                <div className="xh">
                  <span className="xk">{lab[k]}</span>
                  <span className="xm">解答例：{models[k]}</span>
                </div>
                {PARTS.map(([key, name, cls]) =>
                  x[key] && x[key].length ? (
                    <div className={'xs ' + cls} key={key}>
                      <b>{name}</b>
                      <ul>
                        {x[key].map((t, n) => (
                          <li key={n} dangerouslySetInnerHTML={H(t)} />
                        ))}
                      </ul>
                    </div>
                  ) : null,
                )}
                {x.terms && x.terms.length > 0 && (
                  <div className="xs xy">
                    <b>用語</b>
                    <dl>
                      {x.terms.map(([a, b], n) => (
                        <div key={n} style={{ display: 'contents' }}>
                          <dt dangerouslySetInnerHTML={H(a)} />
                          <dd dangerouslySetInnerHTML={H(b)} />
                        </div>
                      ))}
                    </dl>
                  </div>
                )}
              </div>
            );
          })}
          <div className="xk2">
            <b>講評（要約）</b>
            <ul>
              {g.review.map((t, n) => (
                <li key={n} dangerouslySetInnerHTML={H(t)} />
              ))}
            </ul>
          </div>
        </section>
      ))}
    </>
  );
}
