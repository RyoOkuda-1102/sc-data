// 選ぶとすぐ正誤が出る問題
//   左の列：問題文 → 答えたあとの結果と解説 → ヒント。右の列：選択肢
//   狭い画面では1列で、問題文 → 選択肢 → 結果と解説 → ヒント
//   一度選んだら選び直せない。選び直すときは「もう一度解く」（上の段。選んだあとだけ押せる）
//   解説は開閉できる。答えたときは開いて出し、閉じたら（保存する画面では）解き直すまで閉じたまま
import { useRef, useState } from 'react';
import ChoiceOptions from '../components/ChoiceOptions';
import Kbd from '../components/Kbd';
import NavButtons from '../components/NavButtons';
import { blocksHtml, html } from '../lib/blocks';
import { go } from '../lib/route';
import type { Problem, ProblemSection } from '../lib/types';

interface Props {
  p: Extract<Problem, { layout: 'instant' }>;
  section: ProblemSection;
  saved?: string; // 前に選んだ答え（あれば答えた状態で開く）
  savedClosed?: boolean; // 解説を閉じていたか
  nav: { prev: string; next: string }; // 前後の問題の #
  onAnswer: (label: string) => void;
  onRetry: () => void;
  onExplanationToggle: (open: boolean) => void;
}

export default function InstantProblem({ p, section, saved, savedClosed, nav, onAnswer, onRetry, onExplanationToggle }: Props) {
  const [sel, setSel] = useState<string | null>(saved ?? null); // 選んだ選択肢
  const [struck, setStruck] = useState<Record<string, 1>>({}); // 取消線を付けた選択肢（保存しない）
  const [explanationOpen, setExplanationOpen] = useState(!savedClosed);
  // 前後は開いたときのまま（間違えた問題の並びから開いて正解すると、その並びから外れるため）
  const [{ prev, next }] = useState(nav);
  const done = sel !== null; // 結果と解説を出しているか
  const hintRef = useRef<HTMLDetailsElement>(null);
  const stemRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const { answer } = p.choice;

  const choose = (c: string) => {
    if (done) return;
    setSel(c);
    setExplanationOpen(true);
    onAnswer(c);
    // 結果が画面の外に出たら、見えるところまで送る
    requestAnimationFrame(() => resultRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
  };
  const strike = (c: string) =>
    setStruck((s) => {
      const next = { ...s };
      if (next[c]) delete next[c];
      else next[c] = 1;
      return next;
    });
  const retry = () => {
    setStruck({});
    setSel(null);
    onRetry();
    if (hintRef.current) hintRef.current.open = false;
    stemRef.current?.scrollIntoView({ block: 'start' }); // 解説が消えて問題文が隠れないよう、問題文の先頭へ戻す
  };
  const toggleExplanation = (open: boolean) => {
    if (open === explanationOpen) return;
    setExplanationOpen(open);
    onExplanationToggle(open);
  };

  const mark = (c: string) => (!done ? '' : c === answer ? 'ok' : c === sel ? 'ng' : '');
  const ok = sel === answer;

  return (
    <>
      <div className="exbar">
        <button className="back" data-key="Escape" onClick={() => go(section.id)}>
          一覧<Kbd k="Esc" />
        </button>
        <span className="qnav">
          <button className="retry" data-key="r" disabled={!done} onClick={retry}>
            もう一度解く<Kbd k="R" />
          </button>
          <NavButtons prev={prev} next={next} />
        </span>
      </div>
      <section className="ex" id={p.id}>
        <div className="src" {...html(p.source)} />
        <div className="exgrid">
          <div className="exmain">
            <div className="q" ref={stemRef} {...html(blocksHtml(p.stem))} />
            {done && (
              <div className="pbody">
                <div className={'res ' + (ok ? 'okc' : 'ngc')} ref={resultRef}>
                  {ok ? `○ 正解（${answer}）` : `× 不正解（あなた：${sel}／正解：${answer}）`}
                </div>
                <details className="hint explanation" open={explanationOpen} onToggle={(e) => toggleExplanation(e.currentTarget.open)}>
                  <summary data-key="k">
                    解説<Kbd k="K" />
                  </summary>
                  <div {...html(blocksHtml(p.explanation))} />
                </details>
                <div className="exbar qnav exnavb">
                  <NavButtons prev={prev} next={next} />
                </div>
              </div>
            )}
            {p.hint && <details className="hint" ref={hintRef} {...html(`<summary data-key="h">${p.hint.title}<kbd class="kbd" aria-hidden="true">H</kbd></summary>` + blocksHtml(p.hint.blocks))} />}
          </div>
          <aside className="expanel">
            <div className="pq">
              <div className="pframe">
                <ChoiceOptions choice={p.choice} mark={mark} struck={struck} done={done} onChoose={choose} onStrike={strike} />
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
