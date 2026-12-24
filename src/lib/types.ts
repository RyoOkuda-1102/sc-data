// データの型。試験の名前や区分（午前・午後など）はここに書かない。すべて notebook.json とデータで決める

/** HTMLの文字列（問題文・解説など）。画面ではそのままHTMLとして表示する */
export type Html = string;

// ---------- 問題集の設定（notebooks/<名前>/notebook.json） ----------

export interface Notebook {
  title: string; // タブに出る題名
  output: string; // 出来上がりのファイル名（dist/ の下）
  exportTo?: string; // npm run export のコピー先（~ はホームフォルダ）
  storage: string; // ブラウザへの保存のキーの頭
  choiceKeys?: Record<string, string>; // 選択肢の名前と、それを選ぶキー（例：ア → a）
  sets: QuestionSet[]; // 問題のまとまり（試験回など）
  categories?: string[]; // 問題の分類の並び（問題の category はこの中から選ぶ）
  categoryGroups?: { label: string; categories: string[] }[]; // 分類をまとめる見出し（ランダムに出す範囲を選ぶ画面で使う）
  sections: Section[]; // 上のタブの並び
  redirects?: [pattern: string, replacement: string][]; // 古いURLの # を新しい形へ移す（正規表現）
  legacyStorage?: LegacyStorage[]; // 古い保存キーからの引き継ぎ
  removedStorage?: string[]; // もう使わない保存キー（ブラウザから消す。storage の頭も含めた名前で書く）
}

/** 問題のまとまり。order が大きいほど一覧の上に来る */
export interface QuestionSet {
  id: string;
  label: string;
  order: number;
  listLabel?: string; // このまとまりだけ一覧の書き方を変えるとき（{no}・{title}）
}

export type Section = ProblemSection | CardSection;

export interface ProblemSection {
  id: string;
  label: string;
  tabNote?: string; // 上のタブで、名前に小さく添える言葉（例：おすすめ）
  kind: 'problems';
  layout: Layout;
  listLabel: string; // 一覧の1行の書き方（{no}・{title}）
  review?: string; // 間違えた問題のまとまりの名前（instant の区分だけ）。一覧のいちばん上に出す
  cardSource?: { label: string; link: string }; // カードの出典の書き方（{set}・{no}・{label}）
  cardsTitle?: string; // ヒントに問題の cards を並べるときの見出し（instant の区分だけ）
  // 一覧を分類ごとにも並べられるようにする（instant の区分だけ）。一覧の上に出す切り替えの名前（まとまりごと・分類ごと）と、
  // 分類ごとに並べたときの1行の書き方（{set}・{no}・{title}）
  byCategory?: { setLabel: string; label: string; listLabel: string };
}

export interface CardSection {
  id: string;
  label: string;
  tabNote?: string; // 上のタブで、名前に小さく添える言葉
  kind: 'cards';
  groups: string[]; // 分野の並び
  fields: CardField[]; // カードを開いたときに出す項目の並び（見出しと、データのどの項目か）
}

/** カードに出す1項目。text＝1行、list＝箇条書き、links＝押すとそのカードへ飛ぶ語の箇条書き。データが空なら見出しごと出さない */
export type CardField =
  | { key: 'reading' | 'gloss'; label: string; type: 'text' }
  | { key: 'meaning'; label: string; type: 'list' }
  | { key: 'related'; label: string; type: 'links' };

/**
 * 問題の画面の形
 * - instant：解答欄が1つ。選ぶとすぐ正誤と解説が出る
 * - graded：解答欄が複数。全部書いてからまとめて採点する
 */
export type Layout = 'instant' | 'graded';

export interface LegacyStorage {
  from: string; // 古いキー
  to: string; // 新しいキー（storage の後ろに付ける部分）
  keys: 'id' | 'setLabel' | 'same'; // 中身のキーの直し方：問題 id を redirects で直す／試験回の名前を id に直す／そのまま
}

/** 一覧の並べ方：まとまり（試験回など）ごとか、分類ごとか */
export type GroupBy = 'set' | 'category';

/** 一覧の切り替えで選べるもの：並べ方の2つと、ランダム（出す範囲を選ぶ画面） */
export type ListView = GroupBy | 'random';

/** ランダムの1回の出題（<区分>:randomRun）。同期して、ほかの端末でも続きから開けるようにする */
export interface RandomRun {
  startedAt: number; // 始めた時刻。どの出題かを見分けるのにも使う
  picked: string[]; // 始めたときに選んでいたグループの id
  order: string[]; // 出す問題の id（出す順）
  answers: Record<string, string>; // 今回答えたもの
  at: string; // 最後に開いた問題の id
}

// ---------- 中身の部品 ----------

/** 箇条書きの1行。入れ子にできる */
export type Item = Html | { html: Html; children: Item[] };

/** 見た目の種類（解説の色分けなど） */
export type Tone = 'reason' | 'think' | 'must' | 'wrong' | 'terms' | 'review' | 'aim' | 'note' | 'comment';

export type Block =
  | { type: 'html'; html: Html } // HTMLそのまま
  | { type: 'figure'; html: Html } // 図（SVGなど）
  | { type: 'text'; text: string; tone?: Tone } // 文字だけの1段落
  | { type: 'list'; items: Item[] } // 箇条書き
  | { type: 'section'; title: Html; blocks: Block[] } // 見出しと中身
  | { type: 'notes'; title: string; tone: Tone; items: Html[] } // 見出し付きのメモ（根拠・考え方など）
  | { type: 'glossary'; title: string; tone: Tone; terms: { term: Html; desc: Html }[] }; // 用語と説明の対

// ---------- 問題 ----------

/** 問題に共通の部分。id は「区分-まとまり-番号」で、読み込むときに作る */
interface ProblemBase {
  set: string;
  no: number;
  title: string;
  source: Html; // 出典
  category?: string; // 分類（notebook.json の categories のどれか）
}

/** 選ぶとすぐ正誤が出る問題 */
export interface InstantProblem extends ProblemBase {
  stem: Block[]; // 問題文
  choice: Choice; // 選択肢と正解
  cards?: string[]; // この問題に紐づくカード（単語帳の用語の名前。基礎から順）。ヒントの「用語の解説」に並べる
  hint?: { title: Html; blocks: Block[] }; // 開閉できるヒント
  explanation: Block[]; // 解答後に出す解説
}

export type Choice = { answer: string } & (
  | { layout: 'list'; options: { label: string; html: Html }[] }
  | { layout: 'table'; head: Html[]; options: { label: string; cells: Html[] }[] }
  | { layout: 'raw'; options: { label: string; html: Html; style: string }[] }
);

/** 解答欄をまとめて採点する問題 */
export interface GradedProblem extends ProblemBase {
  body: Block[]; // 問題文
  questions: QuestionGroup[]; // 設問と解答欄
  summary: Block[]; // 採点後に出すまとめ（配点の注記・出題趣旨など）
  explanation?: {
    intro: Html[];
    groups: { title: Html; entries: { key: string; blocks: Block[] }[]; after: Block[] }[];
  };
}

export interface QuestionGroup {
  head: string;
  level: 1 | 2; // 1：大きい設問、2：その中の小問
  prompt: Html;
  inputs: Input[];
}

export interface Input {
  key: string;
  label: string; // 解答欄の横の短い名前
  heading: string; // 解説で使う長い名前
  type: 'select' | 'short' | 'long';
  points: number;
  options?: string[];
  accept: string[]; // 自動で〇にする答え
  model: string; // 解答例
}

/** まとめて採点する問題の、採点の結果（ブラウザに問題ごとに保存する） */
export interface GradedResult {
  checked: Record<string, boolean>; // 「要点を満たした」のチェック
  score: number;
  total: number;
}

/** 読み込んだあとの問題（id・区分が付く） */
export type Problem =
  | (InstantProblem & { id: string; section: string; layout: 'instant' })
  | (GradedProblem & { id: string; section: string; layout: 'graded' });

// ---------- 単語帳 ----------

/** 箇条書きの1項目：文字だけか、下の段（items）を持つ項目。下の段も同じ形なので何段でも書ける */
export type ListItem = string | { text: string; items: ListItem[] };

export interface Card {
  term: string;
  reading?: string;
  gloss: string; // 英語の正式名や言いかえ
  group: string; // 分野（cards の groups のどれか）
  meaning: ListItem[]; // なんのためにあるか・しくみ・弱みなどを、短い項目で（下の段も書ける）
  related: string[];
  from: string[]; // 出典の問題 id
}
