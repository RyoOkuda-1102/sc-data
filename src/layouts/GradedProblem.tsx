// 解答欄をまとめて採点する問題：問題文（左）と、設問・解答欄（右。狭い画面では下に重なる）
//   採点すると、解答例・自己採点のチェック・まとめが出て、左は「問題文／解説」を切り替えられる
import { useCallback, useEffect, useRef, useState } from 'react';
import AnswerInput from '../components/AnswerInput';
import BackToListButton from '../components/BackToListButton';
import Blocks from '../components/Blocks';
import NavButtons from '../components/NavButtons';
import RetryButton from '../components/RetryButton';
import { blocksHtml, escape, html } from '../lib/blocks';
import { narrow, normalizeAnswer, observeSize } from '../lib/dom';
import { neighbors } from '../lib/notebook';
import { gradedKey, loadGraded } from '../lib/records';
import { load, save } from '../lib/storage';
import { SYNC_EXTERNAL_EVENT } from '../lib/sync';
import type { GradedProblem as G, Problem, ProblemSection } from '../lib/types';

interface Props {
  p: Extract<Problem, { layout: 'graded' }>;
  section: ProblemSection;
  // 見本の答えと採点（使い方の図用）。渡したときは保存してある記録を読まず、採点した状態で開く
  sample?: { answers: Record<string, string>; checked: Record<string, boolean> };
}

export default function GradedProblem({ p, section, sample }: Props) {
  const ANSWERS = `${section.id}:answers`; // 解答欄に書いた内容（問題ごと）
  const inputs = p.questions.flatMap((g) => g.inputs);
  const total = inputs.reduce((s, it) => s + it.points, 0);
  const [saved] = useState(() => (sample ? { checked: sample.checked } : loadGraded(section.id)[p.id])); // 採点の結果（あれば採点後の画面で開く）
  const [ans, setAns] = useState<Record<string, string>>(() => sample?.answers ?? load<Record<string, Record<string, string>>>(ANSWERS, {})[p.id] ?? {});
  const [graded, setGraded] = useState(!!saved);
  const [checked, setChecked] = useState<Record<string, boolean>>(saved?.checked ?? {}); // 「要点を満たした」のチェック
  const [open, setOpen] = useState(false); // 狭い画面で解答欄を開いているか
  const [tab, setTab] = useState<'q' | 'e'>(saved && p.explanation ? 'e' : 'q'); // q：問題文、e：解説
  const [flash, setFlash] = useState<string | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const panelRef = useRef<HTMLElement | null>(null);
  const contRef = useRef<HTMLDivElement>(null);
  const { prev, next } = neighbors(p);

  // 同期で記録が取り込まれたら、開いている問題の答えと採点も読み直す
  useEffect(() => {
    if (sample) return;
    const onExternal = (e: Event) => {
      const names = (e as CustomEvent<{ names?: string[] }>).detail?.names;
      if (names && !names.includes(ANSWERS) && !names.includes(gradedKey(section.id))) return;
      const result = loadGraded(section.id)[p.id];
      setAns(load<Record<string, Record<string, string>>>(ANSWERS, {})[p.id] ?? {});
      setChecked(result?.checked ?? {});
      setGraded(!!result);
    };
    addEventListener(SYNC_EXTERNAL_EVENT, onExternal);
    return () => removeEventListener(SYNC_EXTERNAL_EVENT, onExternal);
  }, [ANSWERS, p.id, section.id, sample]);

  const storeAnswers = (value: Record<string, string>) => {
    const all = load<Record<string, Record<string, string>>>(ANSWERS, {});
    save(ANSWERS, { ...all, [p.id]: value });
  };
  // 採点の結果を保存する（null なら消す）
  const storeResult = (value: Record<string, boolean> | null) => {
    const all = { ...loadGraded(section.id) };
    if (value) all[p.id] = { checked: value, score: inputs.reduce((s, it) => s + (value[it.key] ? it.points : 0), 0), total };
    else delete all[p.id];
    save(gradedKey(section.id), all);
  };
  const check = (k: string, v: boolean) => {
    const nextChecked = { ...checked, [k]: v };
    setChecked(nextChecked);
    storeResult(nextChecked);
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
    const auto = Object.fromEntries(inputs.map((it) => [it.key, isAccepted(ans[it.key] ?? '', it.accept)]));
    setChecked(auto);
    storeResult(auto);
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
    storeResult(null);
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
    clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlash(null), 1200);
    if (narrow()) setOpen(false);
  };

  // 狭い画面では解答欄が下に重なるので、その高さ分だけ本文の下に余白を足す（解答欄の大きさが変わるたびに合わせる）
  const panel = useCallback((el: HTMLElement | null) => {
    panelRef.current = el;
    if (!el) return;
    return observeSize(el, () => {
      if (bodyRef.current) bodyRef.current.style.paddingBottom = narrow() ? el.offsetHeight + 16 + 'px' : '';
    });
  }, []);

  const filled = inputs.filter((it) => (ans[it.key] ?? '').trim()).length;
  const score = inputs.reduce((s, it) => s + (checked[it.key] ? it.points : 0), 0);
  const toggleHead = () => narrow() && setOpen(!open);

  return (
    <section className="bq" id={p.id}>
      <div className="bhd">
        <BackToListButton section={section.id} className="bback" />
        <div className="bht">
          <h1 className="bh1" {...html(p.source)} />
        </div>
        <span className="bnav">
          <RetryButton confirm disabled={!graded} onRetry={retry} />
          <NavButtons prev={prev} next={next} prevClass="bprev" nextClass="bnext" />
        </span>
      </div>
      <div className="bgrid">
        <div className="bbody" ref={bodyRef}>
          {p.explanation ? (
            <>
              <div className="btabs" hidden={!graded}>
                {BODY_TABS.map(([v, label]) => (
                  <button key={v} className={'btab' + (tab === v ? ' on' : '')} aria-pressed={tab === v} onClick={() => showTab(v)}>
                    {label}
                  </button>
                ))}
              </div>
              <Blocks className="btxt" hidden={tab !== 'q'} blocks={p.body} />
              <div className="bexp" hidden={tab !== 'e'}>
                <Explanation p={p} flash={flash} />
              </div>
            </>
          ) : (
            <Blocks style={{ display: 'contents' }} blocks={p.body} />
          )}
        </div>
        <aside className={'bpanel' + (graded ? ' graded' : '') + (open ? ' open' : '')} ref={panel}>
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
              <Blocks style={{ display: 'contents' }} blocks={p.summary} />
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
                    onCheck={(v) => check(it.key, v)}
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

/** 左の列の切り替え：q＝問題文、e＝解説 */
const BODY_TABS = [
  ['q', '問題文'],
  ['e', '解説'],
] as const;

function isAccepted(value: string, accept: string[]): boolean {
  return !!value.trim() && accept.some((a) => normalizeAnswer(a) === normalizeAnswer(value));
}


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
          <Blocks style={{ display: 'contents' }} blocks={g.after} />
        </section>
      ))}
    </>
  );
}
