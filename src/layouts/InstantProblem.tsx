// 選ぶとすぐ正誤が出る問題：問題文・ヒント（左）と、選択肢・正誤・解説（右。狭い画面では下）
import { useEffect, useRef, useState } from 'react';
import ChoiceOptions from '../components/ChoiceOptions';
import NavButtons, { useArrowKeys } from '../components/NavButtons';
import { blocksHtml, html } from '../lib/blocks';
import { plainKey } from '../lib/dom';
import { neighbors } from '../lib/notebook';
import { go } from '../lib/route';
import type { Problem, ProblemSection } from '../lib/types';

interface Props {
  p: Extract<Problem, { layout: 'instant' }>;
  section: ProblemSection;
  active: boolean;
  onRecord: (id: string, ok: boolean) => void;
}

export default function InstantProblem({ p, section, active, onRecord }: Props) {
  const [sel, setSel] = useState<string | null>(null); // 選んだ選択肢
  const done = sel !== null; // 正誤と解説を出しているか
  const hintRef = useRef<HTMLDetailsElement>(null);
  const stemRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLDivElement>(null);
  const { prev, next } = neighbors(p);
  const { answer, options } = p.choice;

  useEffect(() => {
    if (mainRef.current) mainRef.current.scrollTop = 0;
  }, []);

  // 選択肢を押したとき：同じ選択肢なら解答前に戻す。別の選択肢ならその選択肢で解答する
  const choose = (c: string) => {
    if (sel === c) {
      if (hintRef.current) hintRef.current.open = false;
      setSel(null);
      return;
    }
    setSel(c);
    onRecord(p.id, c === answer);
  };
  const retry = () => {
    setSel(null);
    stemRef.current?.scrollIntoView({ block: 'center' });
  };

  useArrowKeys(active, prev, next);
  // 1〜9 キーで、その番目の選択肢を選ぶ
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (!plainKey(e) || !/^[1-9]$/.test(e.key)) return;
      const c = options[Number(e.key) - 1]?.label;
      if (c) {
        e.preventDefault();
        choose(c);
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });

  const mark = (c: string) => (!done ? '' : c === answer ? 'ok' : c === sel ? 'ng' : '');
  const ok = sel === answer;

  return (
    <>
      <div className="exbar">
        <button className="back" onClick={() => go(section.id)}>
          ← 一覧
        </button>
        <span className="qnav">
          <NavButtons prev={prev} next={next} />
        </span>
      </div>
      <section className="ex" id={p.id}>
        <div className="src" {...html(p.source)} />
        <div className="exgrid">
          <div className="exmain" ref={mainRef}>
            <div className="q" ref={stemRef} {...html(blocksHtml(p.stem))} />
            {p.hint && <details className="hint" ref={hintRef} {...html(`<summary>${p.hint.title}</summary>` + blocksHtml(p.hint.blocks))} />}
          </div>
          <aside className={'expanel' + (done ? ' open' : '')} data-a={answer}>
            <div className="pq">
              <h2>選択肢</h2>
              <div className="pframe">
                <ChoiceOptions choice={p.choice} mark={mark} onChoose={choose} />
              </div>
              <div className="ph" />
            </div>
            <div className="pbody" hidden={!done}>
              <div className="ptop">
                <div className={'res ' + (done ? (ok ? 'okc' : 'ngc') : '')}>
                  {done && (ok ? `○ 正解（${answer}）` : `× 不正解（あなた：${sel}／正解：${answer}）`)}
                </div>
                <button className="pclose" aria-label="閉じる">
                  ×
                </button>
              </div>
              <div style={{ display: 'contents' }} {...html(blocksHtml(p.explanation))} />
              <button className="retry" onClick={retry}>
                もう一度解く
              </button>
              <div className="exbar qnav exnavb">
                <NavButtons prev={prev} next={next} />
              </div>
            </div>
          </aside>
        </div>
      </section>
      <div className="exbar exbot qnav">
        <NavButtons prev={prev} next={next} />
      </div>
    </>
  );
}
