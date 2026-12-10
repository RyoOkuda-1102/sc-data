// 科目A-Ⅱ：試験回ごとの一覧と、1問ずつの解答・解説画面
import { useEffect, useRef, useState } from 'react';
import { A2, A2_ORDER, ykey } from './data.js';
import { load, save } from './util.js';

const REC_KEY = 'sc-a-rec'; // 各問の最初の解答が正解だったか（1：正解、0：不正解）
const TOC_KEY = 'sc-toc-open'; // 一覧で開いている試験回

export default function A2View({ active, hash }) {
  const q = active ? A2.find((x) => x.id === hash) : null;
  const [rec, setRec] = useState(() => {
    try {
      localStorage.removeItem('sc-a-score'); // 古い形式の記録を消す
    } catch {
      /* 何もしない */
    }
    return load(REC_KEY, {});
  });

  // 正答率の記録：最初の解答だけを記録する
  const record = (id, ok) => {
    if (Object.prototype.hasOwnProperty.call(rec, id)) return;
    const next = { ...rec, [id]: ok ? 1 : 0 };
    setRec(next);
    save(REC_KEY, next);
  };
  const resetRec = () => {
    setRec({});
    save(REC_KEY, {});
  };

  // 開いている問題があるときは body に aopen を付ける（専用のレイアウトになる）
  useEffect(() => {
    document.body.classList.toggle('aopen', !!q);
  }, [q]);

  // 前後の問題：同じ試験回の中だけで移動する
  const same = q ? A2_ORDER.filter((x) => x.k === q.k) : [];
  const idx = q ? same.indexOf(q) : -1;
  const prev = idx > 0 ? same[idx - 1].id : '';
  const next = idx >= 0 && idx < same.length - 1 ? same[idx + 1].id : '';

  const vals = Object.values(rec);
  const n = vals.length;
  const c = vals.filter((x) => x === 1).length;

  return (
    <div id="exView" hidden={!active}>
      <div className="scorebar">
        <span className="ascore">
          <span id="ascoreT">
            正解数 {c} / {n} 問中　正答率 {n ? ((c / n) * 100).toFixed(1) + '%' : '-'}
          </span>
          <button id="areset" onClick={resetRec}>
            リセット
          </button>
        </span>
      </div>
      <div className="exbar">
        <button id="back" hidden={!q} onClick={() => (location.hash = 'notes')}>
          ← 一覧
        </button>
        <NavButtons show={!!q} prev={prev} next={next} />
      </div>
      {!q && <Toc />}
      {q && <Question key={q.id} q={q} prev={prev} next={next} onRecord={record} active={active} />}
      <div className="exbar exbot qnav" hidden={!q}>
        <NavButtons show={!!q} prev={prev} next={next} bare />
      </div>
    </div>
  );
}

// 「← 前の問題／次の問題 →」：押せない方もその場に残し、グレーにして押せなくする
function NavButtons({ show, prev, next, bare }) {
  const btns = (
    <>
      <button className="prevQ" hidden={!show} disabled={!prev} onClick={() => prev && (location.hash = prev)}>
        ← 前の問題
      </button>
      <button className="nextQ" hidden={!show} disabled={!next} onClick={() => next && (location.hash = next)}>
        次の問題 →
      </button>
    </>
  );
  return bare ? btns : <span className="qnav">{btns}</span>;
}

// 一覧：試験回ごとに開閉できる。開いている試験回は覚えておく
function Toc() {
  const [open, setOpen] = useState(() => load(TOC_KEY, {}));
  const groups = {};
  for (const x of A2) (groups[x.k] = groups[x.k] || []).push(x);
  const ks = Object.keys(groups).sort((a, b) => ykey(b) - ykey(a));
  const toggle = (k, isOpen) => {
    const next = { ...open, [k]: isOpen ? 1 : 0 };
    setOpen(next);
    save(TOC_KEY, next);
  };
  if (!ks.length) return <p className="sub">まだ解説なし</p>;
  return (
    <div id="toc" className="toc">
      {ks.map((k) => (
        <details key={k} data-k={k} open={!!open[k]} onToggle={(e) => toggle(k, e.currentTarget.open)}>
          <summary>
            {k}（{groups[k].length}問）
          </summary>
          <ul>
            {groups[k]
              .slice()
              .sort((a, b) => a.no - b.no)
              .map((x) => (
                <li
                  key={x.id}
                  tabIndex={0}
                  data-id={x.id}
                  onClick={() => (location.hash = x.id)}
                  onKeyDown={(e) => e.key === 'Enter' && (location.hash = x.id)}
                >
                  <span>{k === '頻出' ? `${x.no}. ${x.title}` : `問${x.no}　${x.title}`}</span>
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

// 1問の画面：問題文・ヒント（左）と、選択肢・正誤・解説（右。スマホでは下）
function Question({ q, prev, next, onRecord, active }) {
  const [sel, setSel] = useState(null); // 選んだ選択肢（ア〜エ）
  const [done, setDone] = useState(false); // 正誤と解説を出しているか
  const hintRef = useRef(null);
  const qRef = useRef(null);
  const mainRef = useRef(null);
  const a = q.answer;

  useEffect(() => {
    if (mainRef.current) mainRef.current.scrollTop = 0;
  }, []);

  // 選択肢を押したとき：同じ選択肢なら解答前に戻す。別の選択肢ならその選択肢で解答する
  const choose = (c) => {
    if (sel === c && done) {
      if (hintRef.current) hintRef.current.open = false;
      setSel(null);
      setDone(false);
      return;
    }
    setSel(c);
    setDone(true);
    onRecord(q.id, c === a);
  };
  // 「もう一度解く」
  const retry = () => {
    setSel(null);
    setDone(false);
    qRef.current?.scrollIntoView({ block: 'center' });
  };

  // キー操作：1〜4で選択肢、← →で前後の問題
  useEffect(() => {
    if (!active) return;
    const onKey = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      const k = '1234'.indexOf(e.key);
      if (k >= 0) {
        const c = 'アイウエ'[k];
        if (allChoices(q).includes(c)) {
          e.preventDefault();
          choose(c);
        }
        return;
      }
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

  const mark = (c) => (!done ? '' : c === a ? 'ok' : c === sel ? 'ng' : '');
  const ok = sel === a;

  return (
    <section className="ex" id={q.id} data-k={q.k} data-q={q.no} data-t={q.title}>
      <div className="src" dangerouslySetInnerHTML={{ __html: q.src }} />
      <div className="exgrid">
        <div className="exmain" ref={mainRef}>
          <div className="q" ref={qRef} dangerouslySetInnerHTML={{ __html: q.stem }} />
          <details
            className="hint"
            ref={hintRef}
            dangerouslySetInnerHTML={{ __html: `<summary>${q.hintSummary}</summary>${q.hint}` }}
          />
        </div>
        <aside className={'expanel' + (done ? ' open' : '')} data-a={a}>
          <div className="pq">
            <h2>選択肢</h2>
            <div className="pframe">
              <Choices ch={q.choices} mark={mark} onChoose={choose} />
            </div>
            <div className="ph" />
          </div>
          <div className="pbody" hidden={!done}>
            <div className="ptop">
              <div className={'res ' + (done ? (ok ? 'okc' : 'ngc') : '')}>
                {done && (ok ? `○ 正解（${a}）` : `× 不正解（あなた：${sel}／正解：${a}）`)}
              </div>
              <button className="pclose" aria-label="閉じる">
                ×
              </button>
            </div>
            <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: q.body }} />
            <button className="retry" onClick={retry}>
              もう一度解く
            </button>
            <div className="exbar qnav exnavb">
              <NavButtons show prev={prev} next={next} bare />
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}

function allChoices(q) {
  const ch = q.choices;
  return (ch.type === 'table' ? ch.rows : ch.items).map((x) => x.c);
}

// 選択肢：ふつうの一覧／表／図や式（3問だけ）の3種類
function Choices({ ch, mark, onChoose }) {
  if (ch.type === 'table') {
    return (
      <div className="pc" style={{ overflowX: 'auto' }}>
        <table className="ctab">
          <tbody>
            <tr>
              <th />
              {ch.head.map((h, i) => (
                <th key={i} dangerouslySetInnerHTML={{ __html: h }} />
              ))}
            </tr>
            {ch.rows.map((r) => (
              <tr key={r.c} data-c={r.c} className={mark(r.c)} onClick={() => onChoose(r.c)}>
                <td>{r.c}</td>
                {r.cells.map((t, i) => (
                  <td key={i} dangerouslySetInnerHTML={{ __html: t }} />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  return (
    <ol className="pc">
      {ch.items.map((x) =>
        ch.type === 'raw' ? (
          <li
            key={x.c}
            data-c={x.c}
            className={mark(x.c)}
            style={styleOf(x.style)}
            onClick={() => onChoose(x.c)}
            dangerouslySetInnerHTML={{ __html: x.html }}
          />
        ) : (
          <li key={x.c} data-c={x.c} className={mark(x.c)} onClick={() => onChoose(x.c)}>
            <span className="cb">{x.c}</span>
            <span className="ct" dangerouslySetInnerHTML={{ __html: x.html }} />
          </li>
        ),
      )}
    </ol>
  );
}

// "display:flex;gap:12px" のような文字列を React の style に変える
function styleOf(s) {
  const o = {};
  for (const part of s.split(';')) {
    const [k, v] = part.split(':');
    if (k && v) o[k.trim().replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = v.trim();
  }
  return o;
}
