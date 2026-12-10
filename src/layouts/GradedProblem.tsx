// 解答欄をまとめて採点する問題：問題文（左）と、設問・解答欄（右。狭い画面では下に重なる）
//   採点すると、解答例・自己採点のチェック・まとめが出て、左は「問題文／解説」を切り替えられる
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import AnswerInput from '../components/AnswerInput';
import NavButtons, { useArrowKeys } from '../components/NavButtons';
import { blocksHtml, html } from '../lib/blocks';
import { narrow, normalizeAnswer, syncTabHeight } from '../lib/dom';
import { neighbors } from '../lib/notebook';
import { go } from '../lib/route';
import { load, save } from '../lib/storage';
import type { GradedProblem as G, Problem, ProblemSection } from '../lib/types';

interface Props {
  p: Extract<Problem, { layout: 'graded' }>;
  section: ProblemSection;
  active: boolean;
}

export default function GradedProblem({ p, section, active }: Props) {
  const ANSWERS = `${section.id}:answers`; // 解答欄に書いた内容（問題ごと）
  const inputs = p.questions.flatMap((g) => g.inputs);
  const total = inputs.reduce((s, it) => s + it.points, 0);
  const [ans, setAns] = useState<Record<string, string>>(() => load<Record<string, Record<string, string>>>(ANSWERS, {})[p.id] ?? {});
  const [graded, setGraded] = useState(false);
  const [checked, setChecked] = useState<Record<string, boolean>>({}); // 「要点を満たした」のチェック
  const [open, setOpen] = useState(false); // 狭い画面で解答欄を開いているか
  const [tab, setTab] = useState<'q' | 'e'>('q'); // q：問題文、e：解説
  const [flash, setFlash] = useState<string | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const contRef = useRef<HTMLDivElement>(null);
  const { prev, next } = neighbors(p);

  const storeAnswers = (value: Record<string, string>) => {
    const all = load<Record<string, Record<string, string>>>(ANSWERS, {});
    save(ANSWERS, { ...all, [p.id]: value });
  };
  const write = (k: string, v: string) => {
    const nextAns = { ...ans, [k]: v };
    setAns(nextAns);
    storeAnswers(nextAns);
  };

  const showTab = (v: 'q' | 'e') => {
    setTab(v);
    bodyRef.current?.scrollTo(0, 0);
  };
  // 採点：答えが accept のどれかと一致すれば自動で〇。記述は解答例と見比べて自分でチェックする
  const grade = () => {
    setChecked(Object.fromEntries(inputs.map((it) => [it.key, isAccepted(ans[it.key] ?? '', it.accept)])));
    setGraded(true);
    setOpen(true);
    showTab(p.explanation ? 'e' : 'q');
    requestAnimationFrame(() => {
      const el = narrow() ? contRef.current : panelRef.current;
      if (el) el.scrollTop = 0;
    });
  };
  const retry = () => {
    storeAnswers({});
    setAns({});
    setGraded(false);
    setChecked({});
    setOpen(false);
    showTab('q');
    if (panelRef.current) panelRef.current.scrollTop = 0;
  };
  // 「解説を見る →」：解説に切り替えて、その解答欄の解説へ移る
  const goExp = (k: string) => {
    setTab('e');
    setFlash(k);
    requestAnimationFrame(() => document.getElementById(`${p.id}-x-${k}`)?.scrollIntoView({ block: 'start' }));
    setTimeout(() => setFlash(null), 1200);
    if (narrow()) setOpen(false);
  };

  // 狭い画面では解答欄が下に重なるので、その高さ分だけ本文の下に余白を足す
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
  useArrowKeys(active, prev, next);

  const filled = inputs.filter((it) => (ans[it.key] ?? '').trim()).length;
  const score = inputs.reduce((s, it) => s + (checked[it.key] ? it.points : 0), 0);
  const toggleHead = () => narrow() && setOpen(!open);

  return (
    <section className="bq" id={p.id}>
      <div className="bhd">
        <button className="bback" onClick={() => go(section.id)}>
          ← 一覧
        </button>
        <div className="bht">
          <h1 className="bh1" {...html(p.source)} />
        </div>
        <span className="bnav">
          <NavButtons prev={prev} next={next} prevClass="bprev" nextClass="bnext" short />
        </span>
      </div>
      <div className="bgrid">
        <div className="bbody" ref={bodyRef}>
          {p.explanation ? (
            <>
              <div className="btabs" hidden={!graded}>
                <button className={'btab' + (tab === 'q' ? ' on' : '')} onClick={() => showTab('q')}>
                  問題文
                </button>
                <button className={'btab' + (tab === 'e' ? ' on' : '')} onClick={() => showTab('e')}>
                  解説
                </button>
              </div>
              <div className="btxt" hidden={tab !== 'q'} {...html(blocksHtml(p.body))} />
              <div className="bexp" hidden={tab !== 'e'}>
                <Explanation p={p} flash={flash} />
              </div>
            </>
          ) : (
            <div style={{ display: 'contents' }} {...html(blocksHtml(p.body))} />
          )}
        </div>
        <aside className={'bpanel' + (graded ? ' graded' : '') + (open ? ' open' : '')} ref={panelRef}>
          <div className="bhead" role="button" tabIndex={0} onClick={toggleHead} onKeyDown={(e) => e.key === 'Enter' && toggleHead()}>
            <b>設問と解答欄</b>
            <span className="bprog">
              {filled}／{inputs.length}問 記入
            </span>
            <span className="barrow" aria-hidden="true" />
          </div>
          <div className="bcont" ref={contRef}>
            <div className="bsum" hidden={!graded}>
              <div className="bscore">{graded ? `自己採点　${score}／${total}点` : ''}</div>
              <div style={{ display: 'contents' }} {...html(blocksHtml(p.summary))} />
              <button className="bretry" onClick={retry}>
                もう一度解く
              </button>
            </div>
            {p.questions.map((g, gi) => (
              <div key={gi} className={'bg' + (g.level === 1 ? ' btop' : '')}>
                <div className="bgh">
                  <b>{g.head}</b>　<span style={{ display: 'contents' }} {...html(g.prompt)} />
                </div>
                {g.inputs.map((it) => (
                  <AnswerInput
                    key={it.key}
                    input={it}
                    value={ans[it.key] ?? ''}
                    onInput={(v) => write(it.key, v)}
                    graded={graded}
                    checked={!!checked[it.key]}
                    onCheck={(v) => setChecked({ ...checked, [it.key]: v })}
                    onGoExp={p.explanation ? () => goExp(it.key) : undefined}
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

function isAccepted(value: string, accept: string[]): boolean {
  return !!value.trim() && accept.some((a) => normalizeAnswer(a) === normalizeAnswer(value));
}

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// 詳しい解説：はじめに → まとまりごとに、各解答欄の解説と、まとまりの後ろの部品（講評など）
function Explanation({ p, flash }: { p: G & { id: string }; flash: string | null }) {
  const byKey = Object.fromEntries(p.questions.flatMap((g) => g.inputs).map((it) => [it.key, it]));
  const e = p.explanation!;
  return (
    <>
      <div className="xintro">
        {e.intro.map((t, n) => (
          <p key={n} {...html(t)} />
        ))}
      </div>
      {e.groups.map((g, gi) => (
        <section className="xg" key={gi}>
          <h3 {...html(g.title)} />
          {g.entries.map(({ key, blocks }) => (
            <div
              key={key}
              className={'xi' + (flash === key ? ' flash' : '')}
              id={`${p.id}-x-${key}`}
              {...html(
                `<div class="xh"><span class="xk">${escape(byKey[key].heading)}</span><span class="xm">解答例：${escape(byKey[key].model)}</span></div>` +
                  blocksHtml(blocks),
              )}
            />
          ))}
          <div style={{ display: 'contents' }} {...html(blocksHtml(g.after))} />
        </section>
      ))}
    </>
  );
}
