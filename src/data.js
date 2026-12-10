// データの読み込み：data/ のJSONをまとめて取り込み、画面で使う形にそろえる
import cards from '../data/cards.json';

// 科目A-Ⅱ：試験回ごとのファイルを全部読み込んで1つの配列にする
const a2Files = import.meta.glob('../data/a2/*.json', { eager: true, import: 'default' });
export const A2 = Object.values(a2Files).flat();

// 科目B：問題ごとのファイル
const bFiles = import.meta.glob('../data/b/*.json', { eager: true, import: 'default' });
export const B = Object.values(bFiles);

export const CARDS = cards;

// 試験回の並び順の値（新しいほど大きい。「頻出」は一番上）
export function ykey(k) {
  if (k === '頻出') return 1e9;
  const m = String(k).match(/^([RH])(\d+)(春|秋)/);
  return m ? ((m[1] === 'R' ? 2018 : 1988) + +m[2]) * 2 + (m[3] === '秋' ? 1 : 0) : 0;
}

// A-Ⅱの全問を「新しい試験回→問番号」の順に並べたもの
export const A2_ORDER = A2.slice().sort((a, b) => ykey(b.k) - ykey(a.k) || a.no - b.no);

// 科目Bの試験回（データにある回を新しい順に。手で足さなくてよい）
export const B_EXAMS = [...new Set(B.map((p) => p.exam))].sort((a, b) => ykey(b) - ykey(a));
export const B_ORDER = B.slice().sort(
  (a, b) => B_EXAMS.indexOf(a.exam) - B_EXAMS.indexOf(b.exam) || a.no - b.no,
);
