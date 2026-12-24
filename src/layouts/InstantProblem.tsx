// 選ぶとすぐ正誤が出る問題
//   左の列：問題文 → 答えたあとの結果と解説 → ヒント。右の列：選択肢
//   狭い画面では1列で、問題文 → 選択肢 → 結果と解説 → ヒント
//   一度選んだら選び直せない。選び直すときは「もう一度解く」（上の段。選んだあとだけ押せる）
//   解説は開閉できる。答えたときは開いて出し、閉じたら（保存する画面では）解き直すまで閉じたまま
//   ヒントは開閉できる。答えたときは解説と一緒に開く。開いたら（保存する画面では）解き直すまで開いたまま。次の問題へ移って戻っても残る
import { useRef, useState, type ReactNode } from 'react';
import BackToListButton from '../components/BackToListButton';
import Blocks from '../components/Blocks';
import ChoiceOptions from '../components/ChoiceOptions';
import Hint from '../components/Hint';
import Kbd from '../components/Kbd';
import NavButtons from '../components/NavButtons';
import RetryButton from '../components/RetryButton';
import { html } from '../lib/blocks';
import type { Problem, ProblemSection } from '../lib/types';

interface Props {
  p: Extract<Problem, { layout: 'instant' }>;
  section: ProblemSection;
  saved?: string; // 前に選んだ答え（あれば答えた状態で開く）
  savedClosed?: boolean; // 解説を閉じていたか
  savedHintOpen?: boolean; // ヒントを開いていたか
  nav: { prev: string; next: string }; // 前後の問題の #
  rate: ReactNode; // 開いた元の範囲の正解率と未回答の数（上の段に出す）
  onAnswer: (label: string) => void;
  onRetry: () => void;
  onExplanationToggle: (open: boolean) => void;
  onHintToggle: (open: boolean) => void;
  sampleStruck?: Record<string, 1>; // はじめから取消線を付けておく選択肢（使い方の図用）
}

export default function InstantProblem({
  p,
  section,
  saved,
  savedClosed,
  savedHintOpen,
  nav,
  rate,
  onAnswer,
  onRetry,
  onExplanationToggle,
  onHintToggle,
  sampleStruck,
}: Props) {
  const [sel, setSel] = useState<string | null>(saved ?? null); // 選んだ選択肢
  const [struck, setStruck] = useState<Record<string, 1>>(sampleStruck ?? {}); // 取消線を付けた選択肢（保存しない）
  const [explanationOpen, setExplanationOpen] = useState(!savedClosed);
  const [hintOpen, setHintOpen] = useState(!!savedHintOpen);
  // 前後は開いたときのまま（間違えた問題の並びから開いて正解すると、その並びから外れるため）
  const [{ prev, next }] = useState(nav);
  const done = sel !== null; // 結果と解説を出しているか
  const stemRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const { answer } = p.choice;

  const choose = (c: string) => {
    if (done) return;
    setSel(c);
    setExplanationOpen(true);
    if (p.hint) toggleHint(true); // ヒントも一緒に開く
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
    onRetry(); // 保存した答えと解説の開閉を消す
    toggleHint(false); // ヒントも閉じる（間違えた問題の並びから開いた画面でも）
    stemRef.current?.scrollIntoView({ block: 'start' }); // 解説が消えて問題文が隠れないよう、問題文の先頭へ戻す
  };
  const toggleExplanation = (open: boolean) => {
    if (open === explanationOpen) return;
    setExplanationOpen(open);
    onExplanationToggle(open);
  };
  const toggleHint = (open: boolean) => {
    setHintOpen(open);
    onHintToggle(open);
  };

  const mark = (c: string) => (!done ? '' : c === answer ? 'ok' : c === sel ? 'ng' : '');
  const ok = sel === answer;

  return (
    <>
      <div className="exbar">
        <BackToListButton section={section.id} className="back" />
        <span className="exrate">{rate}</span>
        <span className="qnav">
          <RetryButton disabled={!done} onRetry={retry} />
          <NavButtons prev={prev} next={next} />
        </span>
      </div>
      <section className="ex" id={p.id}>
        <div className="src" {...html(p.source)} />
        <div className="exgrid">
          <div className="exmain">
            <Blocks className="q" ref={stemRef} blocks={p.stem} />
            {done && (
              <div className="pbody">
                <div className={'res ' + (ok ? 'okc' : 'ngc')} ref={resultRef}>
                  {ok ? `○ 正解（${answer}）` : `× 不正解（あなた：${sel}／正解：${answer}）`}
                </div>
                <details className="hint explanation" open={explanationOpen} onToggle={(e) => toggleExplanation(e.currentTarget.open)}>
                  <summary data-key="k">
                    解説<Kbd k="K" />
                  </summary>
                  <Blocks blocks={p.explanation} />
                </details>
              </div>
            )}
            {p.hint && <Hint hint={p.hint} cards={p.cards ?? []} cardsTitle={section.cardsTitle} open={hintOpen} onToggle={toggleHint} />}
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
