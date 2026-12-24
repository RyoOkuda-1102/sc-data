// 使い方：タブの右端の「使い方」で開く、画面に重ねて出す窓（<dialog>）
//   画面ごとに、本物の部品に見本の値を渡して小さく縮めて出し（押せない）、番号で「ここを押すとこうなる」を説明する
//   図は本物の部品なので、画面を直せば図も同じ見た目になる。番号の丸は、部品の中の要素の位置に重ねる
//   区分の名前・試験回・問題・カードは notebook.json と本物のデータから作る（ここに区分の名前は書かない）
//   いちばん上の目次で、見たい画面の説明へ移る。上の段の「目次」で戻る（この段はスクロールしても残る）
//   閉じる：「閉じる」ボタン、Esc、窓の外を押す
import { useCallback, useRef, useState, type ReactNode, type RefObject } from 'react';
import GradedProblem from '../layouts/GradedProblem';
import InstantProblem from '../layouts/InstantProblem';
import { narrow, observeSize } from '../lib/dom';
import { groupsOf, neighbors, NOTEBOOK, PROBLEMS, SECTIONS } from '../lib/notebook';
import { sampleInstantRecords } from '../lib/records';
import type { CardSection, Problem, ProblemSection, Section } from '../lib/types';
import CardsView from '../views/CardsView';
import { InstantList } from '../views/InstantSectionView';
import { SyncForm } from './SyncSettings';
import Tabs from './Tabs';
import RateText from './RateText';
import Toc, { REVIEW_KEY } from './Toc';

/** 見出しに出す区分の名前。添える言葉まで付けて、同じ名前の区分を見分けられるようにする */
const nameOf = (s: Section) => (s.tabNote ? `${s.label} ${s.tabNote}` : s.label);

/** 説明の1項目：図の中の要素（CSS セレクタ）と、その説明。要素が図に無いとき（狭い画面で隠れるものなど）は番号の丸だけ出さない */
type Item = [selector: string, text: ReactNode];

// 図を描く幅（px）。広い画面では本物と同じ2列の並び、狭い画面では1列の並びで描き、窓の幅に合わせて縮める
const WIDE = 1240;
const NARROW = 400;

const ignore = () => {};
const NO_SEARCH = { query: '', onChange: ignore }; // 図に出す検索欄（何も入れていない）
const searchText = (from: string) => `検索欄：入れた言葉を含む問題だけを出す（${from}から探す）。空白で区切ると、全部を含むものだけになる。「×」で消すと元の一覧に戻る`;
const keyLabel = (label: string) => NOTEBOOK.choiceKeys?.[label]?.toUpperCase();

// ---------- 図 ----------

/**
 * 本物の部品を縮めて出す枠と、番号の丸・説明
 *   height：問題の画面のように画面の高さいっぱいに広がる部品の、図の中での高さ（[広い画面, 狭い画面]）
 */
function Screen({ title, items, height, children }: { title: string; items: Item[]; height?: [number, number]; children: ReactNode }) {
  const [marks, setMarks] = useState<{ n: number; x: number; y: number }[]>([]);
  // 図の中身と番号を付ける要素は最初に決まったまま変わらないので、作り直さない（依存は空）
  const frame = useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    const inner = el.firstElementChild as HTMLElement;
    // 図の中の id を外す（本物の画面と同じ id が2つになり、ページ内の移動が図の方へ飛ばないように）
    for (const x of inner.querySelectorAll('[id]')) x.removeAttribute('id');
    return observeSize(el, () => {
      if (!el.clientWidth) return; // 窓を閉じている間は測らない
      const w = narrow() ? NARROW : WIDE;
      inner.style.width = w + 'px';
      if (height) inner.style.height = (narrow() ? height[1] : height[0]) + 'px';
      inner.style.zoom = String(el.clientWidth / w);
      const base = el.getBoundingClientRect();
      const next: { n: number; x: number; y: number }[] = [];
      items.forEach(([selector], i) => {
        const r = inner.querySelector(selector)?.getBoundingClientRect();
        if (r && r.width) next.push({ n: i + 1, x: r.left - base.left, y: r.top - base.top });
      });
      setMarks(next);
    });
  }, []);

  return (
    <section className="hsec">
      <h3>{title}</h3>
      <div className="hfig" ref={frame} aria-hidden="true">
        <div className="hfig-inner" inert>
          {children}
        </div>
        {marks.map((m) => (
          <i key={m.n} className="hno" style={{ left: m.x, top: m.y }}>
            {m.n}
          </i>
        ))}
      </div>
      <ol className="hlegend">
        {items.map(([, text], i) => (
          <li key={i}>
            <i className="hno">{i + 1}</i>
            <span>{text}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

// ---------- 見本の値 ----------

type Instant = Extract<Problem, { layout: 'instant' }>;
type Graded = Extract<Problem, { layout: 'graded' }>;

/** 正解でない選択肢（not に挙げたものも除く。無ければ正解） */
function wrongLabel(p: Instant, not: string[] = []): string {
  const labels = p.choice.options.map((o) => o.label);
  return labels.find((l) => l !== p.choice.answer && !not.includes(l)) ?? p.choice.answer;
}

// ---------- 画面ごと ----------

function TabsHelp() {
  return (
    <Screen
      title="上のタブ"
      items={[
        ['.tabs button[aria-current=true]', <>問題の種類や単語帳を切り替える（キー 1〜{Math.min(SECTIONS.length, 9)}）。ほかのタブから戻ると、そのタブで最後に見ていた画面が開く</>],
        ['.syncbtn', '記録の同期の設定を開く（同じ合言葉を入れた端末どうしで記録をそろえる）'],
        ['.helpbtn', 'この使い方を開く（狭い画面では「?」）'],
        ['.keysw', 'キーで押す操作のスイッチ。押すたびに切り替わる（青で右がオン）。オフにするとキーが効かなくなり、ボタンの中のキーの表示も消える（キーボードのある広い画面だけに出る）'],
      ]}
    >
      <Tabs current={SECTIONS[0].id} onPick={ignore} keysOn onToggleKeys={ignore} onHelp={ignore} onSync={ignore} />
    </Screen>
  );
}

// 見本の合言葉と状態（本物の合言葉は図に出さない）
const SYNC_SAMPLE = { passphrase: '見本の合言葉', status: { off: false, dirty: false, revision: 12, message: '同期済み' } };

function SyncHelp() {
  return (
    <Screen
      title="記録の同期"
      items={[
        ['.syncoff input', '同期しない：チェックを入れると、この端末の同期を止める。合言葉の欄と「同期」が暗くなり、使えなくなる。解いた記録と合言葉は消えない。チェックを外すと同期を再開し、止めていた間の記録も合わせる'],
        ['.syncfield input', '合言葉：記録をそろえたい端末すべてで、同じものを入れる。知られると記録を見られたり変えられたりするので、長くて、ほかで使っていないものにする'],
        ['.synceye', '合言葉を表示・非表示。忘れたときは、同期している端末でこれを押すと見られる'],
        ['.syncstate', '今の状態。「同期済み」ならそろっている。「未送信」「同期できなかった」のときも、記録はこの端末に残っていて、次に答えたとき・ページを開いたとき・画面に戻ったときなどに送る'],
        ['.syncrow button', '同期：入れた合言葉をこの端末に保存して、すぐに同期する。合言葉が空のときは押せない。ふだんは、答えたとき・ページを開いたとき・画面に戻ったとき・ネットにつながり直したときに自動で同期する。ページを閉じるときや、ほかのタブに移るときも、送っていない記録があれば送る'],
      ]}
    >
      <SyncForm sample={SYNC_SAMPLE} />
    </Screen>
  );
}

/** 図の要らない、同期の決まり */
function SyncRules() {
  return (
    <ul className="hnote">
      <li>そろうもの：答え、正解・不正解、採点の結果、解答欄に書いた文、フラッシュカードの習得済、ランダムの途中の出題（選んだ範囲・順番・今回の答え・最後に開いた問題）など</li>
      <li>そろわないもの：「不正解の問題」から解き直している途中の答え、解説・ヒントの開け閉め、キー操作のオン・オフ、一覧の並べ方と開け閉め、ランダムで出題を始める前のチェック</li>
      <li>別々の端末で解いた記録は、問題ごとに合わせる。同じ問題を両方で変えていたときは、あとから同期した端末の方が残る</li>
      <li>ランダムを両方の端末で新しく始めたときは、あとから始めた出題だけが残る</li>
      <li>どれかの端末でリセットすると、同じ合言葉のほかの端末でも消える</li>
    </ul>
  );
}

function InstantListHelp({ s }: { s: ProblemSection }) {
  const groups = groupsOf(s.id, 'set');
  if (!groups.length) return null;
  // 見本：最初の試験回の1問目は正解、2問目は不正解（「不正解の問題」に入る）、3問目からはまだ答えていない
  const [first, second] = groups[0].problems.filter((p): p is Instant => p.layout === 'instant');
  const answers: Record<string, string> = {};
  if (first) answers[first.id] = first.choice.answer;
  if (second) answers[second.id] = wrongLabel(second);
  const rec = sampleInstantRecords(answers, second ? [second.id] : []);
  const open = { [REVIEW_KEY]: 1, [groups[0].id]: 1 } as Record<string, 0 | 1>;

  const items: Item[] = [
    ['.ascoreT', '全体の正解率。答えた問題のうち、正解した割合'],
    ['.areset', `全ての答えを消す${s.review ? `。「${s.review}」も空になる` : ''}（確かめてから消す）`],
    ['.tocsearch input', `${searchText('題名・問題文・選択肢・ヒント・解説')}${s.review ? `。探している間は「${s.review}」を隠す` : ''}`],
  ];
  if (s.review) {
    items.push(
      ['.toc details.review>summary', `「${s.review}」：間違えた問題が入る。並べ方を切り替えても、並び・開け閉めは同じ。見出しを押すと開け閉めできる`],
      ['.toc details.review .treset', `「${s.review}」を空にする（確かめてから消す）。答えや ✓／✗ は消えない`],
      [
        '.toc details.review li',
        `${s.byCategory ? `上の小さい字は${s.byCategory.setLabel}と${s.byCategory.label}。` : ''}押すと、答える前の状態で解き直せる。前・次も「${s.review}」の並びで動く。正解すると、一覧に戻ったときに消える（元の問題の ✓／✗ は変わらない）`,
      ],
    );
  }
  if (s.byCategory)
    items.push(
      [
        '.tocby',
        `並べ方の切り替え：「${s.byCategory.setLabel}」ごとか「${s.byCategory.label}」ごとに、同じ問題を並べ替える。どちらから解いても記録は同じ。前・次も選んだ並びで動く`,
      ],
      ['.tocby button:last-child', 'ランダム：出す範囲を選ぶ画面を開く'],
    );
  items.push(
    ['.toc details:not(.review)>summary', '試験回：見出しを押すと開け閉めできる（開いたものは覚えている）。右はその回の正解率と、まだ答えていない問題の数（全部答えたら出ない）'],
    ['.toc details:not(.review)>summary .treset', 'その回の答えを消す（確かめてから消す）'],
    ['.toc details:not(.review) li:nth-child(2)', '問題：押すと開く。✓＝正解、✗＝不正解、印なし＝まだ答えていない'],
  );
  return (
    <Screen title={`${nameOf(s)}：一覧`} items={items}>
      <div className="view v-instant">
        <InstantList section={s} rec={rec} open={open} search={NO_SEARCH} grouping={{ by: 'set', onChange: ignore, picked: [], onPick: ignore, onStart: ignore }} />
      </div>
    </Screen>
  );
}

/** ランダムに出す範囲を選ぶ画面。見本：最初のまとまりを選んだところ */
function RandomHelp({ s }: { s: ProblemSection }) {
  const first = groupsOf(s.id, 'set')[0];
  if (!s.byCategory || !first) return null;
  const { setLabel, label } = s.byCategory;
  const items: Item[] = [
    ...(s.review
      ? ([['.toc details.review>summary', `「${s.review}」：一覧に出るものと同じ（開け閉めも共通）。ランダムで間違えた問題も入る。問題を押すと解き直せる`]] as Item[])
      : []),
    ['.rchosen', '途中でやめた出題の、始めたときに選んだもの。下のチェックを変えても、「出題開始」を押すまで変わらない'],
    ['.rresume', '途中でやめた出題を、最後に開いていた問題から続ける（同じ問題・同じ順）。答えた後にやめたなら、答えと解説が出た状態で開く。「出題開始」を押すと、前の続きには戻れない。同期していれば、ほかの端末で始めた出題も続けられる'],
    ['.rgrid label', `${setLabel}：出したいものにチェックを入れる`],
    ['.rparent', `${label}：出したいものにチェックを入れる。見出しのチェックで、中をまとめて選べる。「${setLabel}」と「${label}」の両方に入れると、どちらかに入る問題が全部出る（重なる問題は1回だけ）`],
    ['.rfoot button:first-child', '全部にチェックを入れる'],
    ['.rfoot button:nth-child(2)', 'チェックを全部外す'],
    ['.rcount', '出る問題の数'],
    ['.rstart', '出題を始める。ばらばらの順に、答える前の状態で出る。前・次もその順で動く。答えると、その問題の記録は新しい答えに変わる'],
  ];
  return (
    <Screen title={`${nameOf(s)}：ランダム`} items={items}>
      <div className="view v-instant">
        <Toc
          section={s}
          mark={() => null}
          open={{}}
          review={s.review ? { label: s.review, problems: first.problems.slice(0, 3), onReset: ignore } : undefined}
          grouping={{
            by: 'random',
            onChange: ignore,
            picked: [first.id],
            onPick: ignore,
            onStart: ignore,
            resume: { at: 17, total: 25, picked: [first.id], onResume: ignore },
          }}
        />
      </div>
    </Screen>
  );
}

function InstantProblemHelp({ s }: { s: ProblemSection }) {
  // 見本：ふつうの選択肢でヒントのある問題。不正解の選択肢を選び、ほかの不正解の1つに取消線
  const ps = PROBLEMS.filter((p): p is Instant => p.section === s.id && p.layout === 'instant');
  const p = ps.find((x) => x.choice.layout === 'list' && x.hint) ?? ps[0];
  if (!p) return null;
  const chosen = wrongLabel(p);
  const struck = wrongLabel(p, [chosen]);
  const labels = p.choice.options.map((o) => o.label);
  const keys = labels.map(keyLabel).filter(Boolean).join(' ');
  return (
    <Screen
      title={`${nameOf(s)}：問題`}
      height={[760, 1100]}
      items={[
        ['[data-key="Escape"]', '一覧に戻る（Esc）'],
        ['.exrate', '正解率と、まだ答えていない問題の数。試験回から開けばその試験回、分類から開けばその分類、ランダムなら今回の出題の分' + (s.review ? `。「${s.review}」から開けば「${s.review}」に入っている問題の分` : '')],
        ['.retry', '答えを消して、選び直す（R）。答えるまでは押せない'],
        ['[data-key="ArrowRight"]', '前・次の問題へ（← →）'],
        ['.res', '選ぶとすぐ結果が出る。答えは保存され、開き直しても残る'],
        ['details.explanation>summary', '解説：見出しを押すと開け閉めできる（K）。閉じると、解き直すまで閉じたまま'],
        ['details.hint:not(.explanation)>summary', 'ヒント：答える前でも開ける（H）'],
        [
          '.copt .canswer',
          `選択肢の${labels.join('・')}：押すと答える${keys ? `（${keys}）` : ''}。一度選ぶと選び直せない。正解は緑、選んだ不正解は赤。狭い画面では問題文の下に出る`,
        ],
        ['.copt.struck .ct', '選択肢の文章：押すと取消線を付け外しできる（消去法用。答えたあとも使える）'],
      ]}
    >
      <div className="view v-instant">
        <InstantProblem
          p={p}
          section={s}
          saved={chosen}
          nav={neighbors(p)}
          rate={<RateText problems={ps.filter((x) => x.set === p.set)} answers={{ [p.id]: chosen }} />}
          onAnswer={ignore}
          onRetry={ignore}
          onExplanationToggle={ignore}
          onHintToggle={ignore}
          sampleStruck={struck !== chosen ? { [struck]: 1 } : {}}
        />
      </div>
    </Screen>
  );
}

/** まとめて採点する区分の一覧。見本：最初の問題だけ採点した状態 */
function GradedListHelp({ s }: { s: ProblemSection }) {
  const first = groupsOf(s.id, 'set')[0];
  if (!first) return null;
  const done = first.problems[0];
  return (
    <Screen
      title={`${nameOf(s)}：一覧`}
      items={[
        ['.tocsearch input', searchText('題名・問題文・設問・解答例・解説')],
        ['.toc summary', '試験回：見出しを押すと開け閉めできる（開いたものは覚えている）'],
        ['.toc details li', '問題：押すと開く'],
        ['.toc .mark', '自己採点の点数。採点した問題にだけ出る'],
      ]}
    >
      <div className="view v-graded">
        <Toc section={s} mark={(p) => (p === done ? { text: '40／50点', cls: 'done' } : null)} open={{ [first.id]: 1 }} search={NO_SEARCH} />
      </div>
    </Screen>
  );
}

function GradedHelp({ s }: { s: ProblemSection }) {
  // 見本：全部の解答欄に解答例を書いて採点し、最後の1つだけ「要点を満たした」を外した状態
  const p = PROBLEMS.find((x): x is Graded => x.section === s.id && x.layout === 'graded');
  if (!p) return null;
  const inputs = p.questions.flatMap((g) => g.inputs);
  const answers = Object.fromEntries(inputs.map((it) => [it.key, it.model]));
  const checked = Object.fromEntries(inputs.map((it, i) => [it.key, i < inputs.length - 1]));
  return (
    <Screen
      title={`${nameOf(s)}：問題`}
      height={[760, 900]}
      items={[
        ['.bnav .retry', '書いた答えと採点を消して、解き直す（R・確かめてから消す）。採点するまでは押せない'],
        ['.btabs', '採点したあとは、「問題文」と「解説」を切り替えられる'],
        ['.bhead', '設問と解答欄。書いた数が出る。狭い画面では下に重なっていて、見出しを押して開け閉めする'],
        ['.bscore', '自己採点の合計点。解答欄に答えを書き、いちばん下の「採点＋解説を見る」を押すと出る。一覧の問題の右にも出る'],
        ['.bin', '解答欄：答えを書く。書いた答えは保存される'],
        ['.bchk', '解答例と見比べて、要点を満たしていればチェックを付ける。決まった答えと同じものは、最初からチェックが付く'],
        ['.bgo', 'その解答欄の解説へ移る'],
      ]}
    >
      <div className="view v-graded">
        <GradedProblem p={p} section={s} sample={{ answers, checked }} />
      </div>
    </Screen>
  );
}

function CardsHelp({ s }: { s: CardSection }) {
  return (
    <Screen
      title={nameOf(s)}
      items={[
        ['[data-key="Escape"]', '用語の一覧を出す（Esc）。用語を押すと、そのカードへ移る。一覧の上の検索欄に言葉を入れると、それを含むカードだけになる。一覧を出している間は「カードに戻る」になり、Esc でも戻れる'],
        ['.bar select', '分野で絞る'],
        ['.bar select + select', '「すべて／未習得／習得済」で絞る'],
        ['[data-key="s"]', 'カードの順番を混ぜる（S）'],
        ['.cnt', '今が何枚目か、覚えた（習得済の）数'],
        ['.card', `カード：押すと、${s.fields.map((f) => f.label).join('・')}を表示・非表示（Space）`],
        ['[data-key="x"]', '覚えたかどうかの印を付ける（未習得 X・習得済 O）'],
        ['[data-key="ArrowRight"]', '前・次のカードへ（← →）'],
      ]}
    >
      <CardsView section={s} active />
    </Screen>
  );
}

// ---------- 窓 ----------

/** 目次の1項目と、押すと移る説明 */
interface Page {
  name: string;
  body: ReactNode;
}

/** 区分の説明。画面ごとに分ける */
function pagesOf(s: (typeof SECTIONS)[number]): Page[] {
  if (s.kind === 'cards') return [{ name: 'カード', body: <CardsHelp s={s} /> }];
  if (!groupsOf(s.id, 'set').length) return []; // まだ問題が無い区分
  if (s.layout === 'graded')
    return [
      { name: '一覧', body: <GradedListHelp s={s} /> },
      { name: '問題', body: <GradedHelp s={s} /> },
    ];
  return [
    { name: '一覧', body: <InstantListHelp s={s} /> },
    ...(s.byCategory ? [{ name: 'ランダム', body: <RandomHelp s={s} /> }] : []),
    { name: '問題', body: <InstantProblemHelp s={s} /> },
  ];
}

/** 目次の行（共通と、区分ごと）。説明もこの順に並べる */
const CHAPTERS: { label: string; pages: Page[] }[] = [
  {
    label: '共通',
    pages: [
      { name: '上のタブ', body: <TabsHelp /> },
      {
        name: '記録の同期',
        body: (
          <>
            <SyncHelp />
            <SyncRules />
          </>
        ),
      },
    ],
  },
  ...SECTIONS.map((s) => ({ label: nameOf(s), pages: pagesOf(s) })),
].filter((c) => c.pages.length);

export default function Help({ dialogRef }: { dialogRef: RefObject<HTMLDialogElement | null> }) {
  const pageRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const close = () => dialogRef.current?.close();
  // 移った先を選んだ状態にして、続けてキーで動かせるようにする（ハッシュは画面の切り替えに使うので、リンクにはしない）
  const jump = (key: string) => {
    const el = pageRefs.current[key];
    el?.scrollIntoView({ block: 'start' });
    el?.focus({ preventScroll: true });
  };
  return (
    <dialog
      className="help"
      ref={dialogRef}
      onClick={(e) => e.target === e.currentTarget && close()} // 窓の外（背景）を押したら閉じる
    >
      <div className="helpbody">
        <div className="helphead">
          <h2>使い方</h2>
          <button onClick={() => dialogRef.current?.scrollTo({ top: 0 })}>目次</button>
          <button onClick={close}>閉じる</button>
        </div>
        <p className="hnote">
          図は本物の画面を小さくしたもので、押しても動かない。番号の説明を見てほしい。（ ）の英字や矢印は、キーボードで押せるキー。解いた記録はこのブラウザの中に保存され、閉じても残る。別の端末やブラウザとそろえたいときは「同期」を使う
        </p>
        <nav className="htoc" aria-label="使い方の目次">
          {CHAPTERS.map((c, i) => (
            <div key={i} className="htocrow">
              <span className="htoclabel">{c.label}</span>
              <span className="htocpages">
                {c.pages.map((p) => (
                  <button key={p.name} onClick={() => jump(`${i}:${p.name}`)}>
                    {p.name}
                  </button>
                ))}
              </span>
            </div>
          ))}
        </nav>
        {CHAPTERS.map((c, i) =>
          c.pages.map((p) => (
            <div
              key={`${i}:${p.name}`}
              className="hpage"
              tabIndex={-1}
              ref={(el) => {
                pageRefs.current[`${i}:${p.name}`] = el;
              }}
            >
              {p.body}
            </div>
          )),
        )}
      </div>
    </dialog>
  );
}
