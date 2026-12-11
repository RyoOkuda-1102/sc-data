// 使い方：タブの右端の「使い方」で開く、画面に重ねて出す窓（<dialog>）
//   画面ごとに、見た目を小さく再現した図（押せない）に番号を付け、その番号で「ここを押すとこうなる」を説明する
//   区分の名前・試験回の名前・選択肢のキーは notebook.json から作る（ここに区分の名前は書かない）
//   閉じる：「閉じる」ボタン、Esc、窓の外を押す
import type { ReactNode, RefObject } from 'react';
import { groupBySet, NOTEBOOK, SECTIONS } from '../lib/notebook';
import type { CardSection, ProblemSection } from '../lib/types';

// ---------- 図の部品 ----------

/** 図の中の番号の丸 */
const No = ({ n }: { n: number }) => <i className="m-no">{n}</i>;
/** 図の中のボタン */
const Btn = ({ children, cls = '' }: { children: ReactNode; cls?: string }) => <span className={'m-btn ' + cls}>{children}</span>;
/** 図の中のキーの表示 */
const Key = ({ k }: { k: string }) => <span className="m-key">{k}</span>;

/**
 * 番号の振り方：図の中で numbers.of('名前') を呼んだ順に 1, 2, 3… と振る。
 * 説明の一覧は同じ名前で番号を引くので、図に無い項目（区分に review が無いときなど）は自然に抜ける
 */
function numbering() {
  const order: string[] = [];
  return {
    of(id: string) {
      if (!order.includes(id)) order.push(id);
      return order.indexOf(id) + 1;
    },
    has: (id: string) => order.includes(id),
  };
}

/** 図と、番号付きの説明を横に並べる（狭い画面では縦） */
function Screen({ title, figure, items }: { title: string; figure: ReactNode; items: [no: number, text: ReactNode][] }) {
  return (
    <section className="m-section">
      <h3>{title}</h3>
      <div className="m-wrap">
        <div className="m-screen" aria-hidden="true">
          {figure}
        </div>
        <ol className="m-legend">
          {items.map(([n, text]) => (
            <li key={n}>
              <No n={n} />
              <span>{text}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const keyLabel = (label: string) => NOTEBOOK.choiceKeys?.[label]?.toUpperCase();

// ---------- 画面ごとの説明 ----------

function TabsHelp() {
  const no = numbering();
  const figure = (
    <div className="m-tabs">
      {SECTIONS.map((s, i) => (
        <span key={s.id} className={'m-tab' + (i === 0 ? ' on' : '')}>
          {s.label}
          {i < 9 && <Key k={String(i + 1)} />}
          {i === 0 && <No n={no.of('tab')} />}
        </span>
      ))}
      <span className="m-tools">
        <Btn cls="round">使い方</Btn>
        <No n={no.of('help')} />
        <Btn cls="round on">キー操作 ON</Btn>
        <No n={no.of('keys')} />
      </span>
    </div>
  );
  return (
    <Screen
      title="上のタブ"
      figure={figure}
      items={[
        [no.of('tab'), <>問題の種類や単語帳を切り替える（キー 1〜{Math.min(SECTIONS.length, 9)}）。ほかのタブから戻ると、そのタブで最後に見ていた画面が開く</>],
        [no.of('help'), 'この使い方を開く（狭い画面では「?」）'],
        [no.of('keys'), 'キーで押す操作の ON／OFF。OFF にするとキーが効かなくなり、ボタンの中のキーの表示も消える（キーボードのある広い画面だけに出る）'],
      ]}
    />
  );
}

function InstantListHelp({ s }: { s: ProblemSection }) {
  const no = numbering();
  const sets = groupBySet(s.id).map(([set]) => set.label);
  const [first = '（試験回）', second = '（試験回）'] = sets;
  const figure = (
    <>
      <div className="m-bar">
        トータル正解率 75.0%（3／4）
        <No n={no.of('total')} />
        <Btn cls="danger">全てリセット</Btn>
        <No n={no.of('resetAll')} />
      </div>
      {s.review && (
        <div className="m-group">
          <div className="m-head review">
            ▾ {s.review}（1問）
            <No n={no.of('review')} />
            <Btn cls="small">リセット</Btn>
            <No n={no.of('reviewReset')} />
          </div>
          <div className="m-subhead">{first}（1問）</div>
          <div className="m-row deep">
            3. 〇〇〇〇〇〇
            <No n={no.of('reviewRow')} />
          </div>
        </div>
      )}
      <div className="m-group">
        <div className="m-head">
          ▾ {first}（25問）
          <No n={no.of('set')} />
          <span className="m-sub">正解率 66.7%（2／3）</span>
          <Btn cls="small">リセット</Btn>
          <No n={no.of('setReset')} />
        </div>
        <div className="m-row">
          1. 〇〇〇〇〇〇<span className="m-ok">✓</span>
        </div>
        <div className="m-row">
          2. 〇〇〇〇〇〇
          <No n={no.of('row')} />
          <span className="m-ng">✗</span>
        </div>
        <div className="m-row">3. 〇〇〇〇〇〇</div>
      </div>
      <div className="m-group">
        <div className="m-head">
          ▸ {second}（25問）<span className="m-sub">正解率 -（0／0）</span>
          <Btn cls="small">リセット</Btn>
        </div>
      </div>
    </>
  );
  const items: [number, ReactNode][] = [
    [no.of('total'), '全体の正解率。答えた問題のうち、正解した割合'],
    [no.of('resetAll'), `全ての答えを消す${s.review ? `。「${s.review}」も空になる` : ''}（確認あり）`],
  ];
  if (s.review) {
    items.push(
      [no.of('review'), `「${s.review}」：間違えた問題が、試験回ごとに分けて入る。見出しを押すと開け閉めできる`],
      [no.of('reviewReset'), `「${s.review}」を空にする（確認あり）。答えや ✓／✗ は消えない`],
      [
        no.of('reviewRow'),
        <>
          押すと、答える前の状態で解き直せる。前・次も「{s.review}」の並びで動く。正解すると、一覧に戻ったときに消える（元の問題の ✓／✗ は変わらない）
        </>,
      ],
    );
  }
  items.push(
    [no.of('set'), '試験回：見出しを押すと開け閉めできる（開いたものは覚えている）。右はその回の正解率'],
    [no.of('setReset'), 'その回の答えを消す（確認あり）'],
    [no.of('row'), '問題：押すと開く。✓＝正解、✗＝不正解、印なし＝まだ答えていない'],
  );
  return <Screen title={`${s.label}：一覧`} figure={figure} items={items} />;
}

function InstantProblemHelp({ s }: { s: ProblemSection }) {
  const no = numbering();
  const labels = Object.keys(NOTEBOOK.choiceKeys ?? {});
  const choices = labels.length ? labels : ['1', '2', '3', '4'];
  const [wrong, right] = [choices[1], choices[choices.length - 1]];
  const figure = (
    <>
      <div className="m-top">
        <Btn>
          一覧<Key k="Esc" />
        </Btn>
        <No n={no.of('back')} />
        <span className="m-space" />
        <Btn>
          もう一度解く<Key k="R" />
        </Btn>
        <No n={no.of('retry')} />
        <Btn>
          前<Key k="←" />
        </Btn>
        <Btn>
          次<Key k="→" />
        </Btn>
        <No n={no.of('nav')} />
      </div>
      <div className="m-cols half">
        <div className="m-left">
          <div className="m-text">（問題文）〇〇〇〇〇〇〇〇〇〇〇〇〇〇〇〇〇〇〇〇〇〇〇〇</div>
          <div className="m-res">
            × 不正解（あなた：{wrong}／正解：{right}）
            <No n={no.of('result')} />
          </div>
          <div className="m-box">
            ▾ 解説<Key k="K" />
            <No n={no.of('exp')} />
            <div className="m-text">〇〇〇〇〇〇〇〇〇〇〇〇〇〇〇〇</div>
          </div>
          <div className="m-box">
            ▸ ヒント<Key k="H" />
            <No n={no.of('hint')} />
          </div>
        </div>
        <div className="m-right m-pframe">
          {choices.map((c) => (
            <div key={c} className={'m-choice' + (c === right ? ' ok' : c === wrong ? ' ng' : '')}>
              <span className="m-cb">
                <span className="m-circle">{c}</span>
                {keyLabel(c) && <Key k={keyLabel(c)!} />}
              </span>
              {c === choices[0] && <No n={no.of('choice')} />}
              <span className="m-ctext">
                {c === choices[0] ? <s>〇〇〇〇〇〇〇〇</s> : '〇〇〇〇〇〇〇〇'}
                {c === choices[0] && <No n={no.of('strike')} />}
              </span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
  const keys = labels.map((l) => keyLabel(l)).filter(Boolean).join(' ');
  return (
    <Screen
      title={`${s.label}：問題`}
      figure={figure}
      items={[
        [no.of('back'), '一覧に戻る（Esc）'],
        [no.of('retry'), '答えを消して、選び直す（R）。答えるまでは押せない'],
        [no.of('nav'), '前・次の問題へ（← →）'],
        [no.of('result'), '選ぶとすぐ結果が出る。答えは保存され、開き直しても残る'],
        [no.of('exp'), '解説：見出しを押すと開け閉めできる（K）。閉じると、解き直すまで閉じたまま'],
        [no.of('hint'), 'ヒント：答える前でも開ける（H）'],
        [
          no.of('choice'),
          `選択肢の${choices.join('・')}：押すと答える${keys ? `（${keys}）` : ''}。一度選ぶと選び直せない。正解は緑、選んだ不正解は赤。狭い画面では問題文の下に出る`,
        ],
        [no.of('strike'), '選択肢の文章：押すと取消線を付け外しできる（消去法用。答えたあとも使える）'],
      ]}
    />
  );
}

function GradedHelp({ s }: { s: ProblemSection }) {
  const no = numbering();
  const figure = (
    <>
      <div className="m-top">
        <Btn>
          一覧<Key k="Esc" />
        </Btn>
        <span className="m-title">（出典）問1</span>
        <Btn>
          もう一度解く<Key k="R" />
        </Btn>
        <No n={no.of('retry')} />
        <Btn>
          前<Key k="←" />
        </Btn>
        <Btn>
          次<Key k="→" />
        </Btn>
      </div>
      <div className="m-cols">
        <div className="m-left">
          <div className="m-tabsmall">
            <span className="on">問題文</span>
            <span>解説</span>
            <No n={no.of('tabs')} />
          </div>
          <div className="m-text">（問題文）〇〇〇〇〇〇〇〇〇〇〇〇〇〇〇〇〇〇〇〇〇〇〇〇〇〇〇〇〇〇〇〇</div>
        </div>
        <div className="m-right m-panel">
          <div className="m-panelhead">
            設問と解答欄<span className="m-sub">3／3問 記入</span>
            <No n={no.of('panel')} />
          </div>
          <div className="m-score">
            自己採点 12／20点
            <No n={no.of('score')} />
          </div>
          <div className="m-input">
            <div>
              <b>a</b> <span className="m-field">〇〇〇〇</span>
              <No n={no.of('input')} />
            </div>
            <div className="m-sub">あなた：〇〇〇〇</div>
            <div className="m-sub">解答例：〇〇〇〇</div>
            <div>
              ☑ 要点を満たした（4点）
              <No n={no.of('check')} />
            </div>
            <Btn cls="small">解説を見る →</Btn>
            <No n={no.of('goExp')} />
          </div>
          <Btn cls="primary">採点＋解説を見る</Btn>
          <No n={no.of('grade')} />
        </div>
      </div>
    </>
  );
  return (
    <Screen
      title={`${s.label}：問題`}
      figure={figure}
      items={[
        [no.of('retry'), '書いた答えと採点を消して、解き直す（R・確認あり）。採点するまでは押せない'],
        [no.of('tabs'), '採点したあとは、「問題文」と「解説」を切り替えられる'],
        [no.of('panel'), '設問と解答欄。書いた数が出る。狭い画面では、見出しを押して開け閉めする'],
        [no.of('score'), '採点したあとに出る自己採点の合計点。一覧の問題の右にも出る'],
        [no.of('input'), '解答欄に答えを書く。書いた答えは保存される'],
        [no.of('check'), '解答例と見比べて、要点を満たしていればチェックを付ける。決まった答えと同じものは、最初からチェックが付く'],
        [no.of('goExp'), 'その解答欄の解説へ移る'],
        [no.of('grade'), '書き終えたら押す。採点の画面になる'],
      ]}
    />
  );
}

function CardsHelp({ s }: { s: CardSection }) {
  const no = numbering();
  const figure = (
    <>
      <div className="m-top">
        <Btn>
          一覧<Key k="Esc" />
        </Btn>
        <No n={no.of('index')} />
        <Btn>{s.groups[0] ?? '分野'} ▾</Btn>
        <No n={no.of('group')} />
        <Btn>すべて ▾</Btn>
        <No n={no.of('mode')} />
        <Btn>
          シャッフル<Key k="S" />
        </Btn>
        <No n={no.of('shuffle')} />
        <span className="m-sub">
          3 / 120（習得済 10 / 120）
          <No n={no.of('count')} />
        </span>
      </div>
      <div className="m-card">
        （用語）
        <No n={no.of('card')} />
      </div>
      <div className="m-center m-sub">
        カードを裏返す<Key k="Space" />
      </div>
      <div className="m-nav">
        <Btn>
          前へ<Key k="←" />
        </Btn>
        <Btn>
          未習得<Key k="X" />
        </Btn>
        <No n={no.of('mark')} />
        <Btn>
          習得済<Key k="O" />
        </Btn>
        <Btn>
          次へ<Key k="→" />
        </Btn>
        <No n={no.of('nav')} />
      </div>
    </>
  );
  return (
    <Screen
      title={s.label}
      figure={figure}
      items={[
        [no.of('index'), '用語の一覧を出す（Esc）。用語を押すと、そのカードへ移る。一覧を出している間は「カードに戻る」になり、Esc でも戻れる'],
        [no.of('group'), '分野で絞る'],
        [no.of('mode'), '「すべて／未習得／習得済」で絞る'],
        [no.of('shuffle'), 'カードの順番を混ぜる（S）'],
        [no.of('count'), '今が何枚目か、覚えた（習得済の）数'],
        [no.of('card'), 'カード：押すと裏返り、意味や要点、関連する用語が出る（Space）'],
        [no.of('mark'), '覚えたかどうかの印を付ける（未習得 X・習得済 O）'],
        [no.of('nav'), '前・次のカードへ（← →）'],
      ]}
    />
  );
}

// ---------- 窓 ----------

export default function Help({ dialogRef }: { dialogRef: RefObject<HTMLDialogElement | null> }) {
  const close = () => dialogRef.current?.close();
  return (
    <dialog
      className="help"
      ref={dialogRef}
      onClick={(e) => e.target === e.currentTarget && close()} // 窓の外（背景）を押したら閉じる
    >
      <div className="helpbody">
        <div className="helphead">
          <h2>使い方</h2>
          <button onClick={close}>閉じる</button>
        </div>
        <p className="m-note">
          図は画面を小さくしたもので、押しても動かない。番号の説明を見てほしい。（ ）の英字や矢印は、キーボードで押せるキー。解いた記録はこのブラウザの中に保存され、閉じても残る（別のブラウザとは共有されない）
        </p>
        <TabsHelp />
        {SECTIONS.map((s) =>
          s.kind === 'cards' ? (
            <CardsHelp key={s.id} s={s} />
          ) : s.layout === 'graded' ? (
            <GradedHelp key={s.id} s={s} />
          ) : (
            <div key={s.id}>
              <InstantListHelp s={s} />
              <InstantProblemHelp s={s} />
            </div>
          ),
        )}
      </div>
    </dialog>
  );
}
