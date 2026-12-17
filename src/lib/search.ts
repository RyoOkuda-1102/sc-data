// 一覧の検索：問題の一覧では問題の文（題名・出典・問題文・選択肢・ヒント・解説など）に、入れた語が全部含まれるか
//   単語帳の一覧ではカードの文（用語と、設定の fields で出す項目）に、入れた語が全部含まれるか
//   図（figure）は探さない（SVG の座標や記号で当たってしまうため）
//   全角半角・大文字小文字はそろえて比べる。空白で区切った語は全部を含むものだけ（AND）
//   問題ごとの文は、初めて探したときに作って覚えておく
import { blocksHtml, escape } from './blocks';
import { CARD_BY_TERM, CARD_SECTION, CARDS } from './notebook';
import type { Block, Card, CardField, Html, ListItem, Problem } from './types';

/** 比べるためにそろえる（NFKC・小文字） */
const norm = (s: string) => s.normalize('NFKC').toLowerCase();

/** 箇条書きの文字を、下の段まで全部並べる */
const itemTexts = (items: ListItem[]): string[] => items.flatMap((t) => (typeof t === 'string' ? [t] : [t.text, ...itemTexts(t.items)]));

/** カードの、設定（fields）で出す項目の文字 */
function fieldTexts(c: Card, f: CardField): string[] {
  if (f.key === 'meaning') return itemTexts(c.meaning);
  if (f.key === 'related') return c.related;
  return c[f.key] ? [c[f.key] as string] : [];
}

const CARD_BY_NORM = new Map(CARDS.map((c) => [norm(c.term), c]));

/** 語（関連に書いた名前など）から、その語のカードを見つける。比べ方は検索と同じ（全角半角・大文字小文字をそろえる） */
export function findCard(word: string): Card | undefined {
  return CARD_BY_NORM.get(norm(word));
}

/** 図を除いた部品（見出しの中も） */
function withoutFigures(blocks: Block[]): Block[] {
  return blocks
    .filter((b) => b.type !== 'figure')
    .map((b) => (b.type === 'section' ? { ...b, blocks: withoutFigures(b.blocks) } : b));
}

/** HTML から文字だけを取り出す */
function textOf(html: Html): string {
  return new DOMParser().parseFromString(html, 'text/html').body.textContent ?? '';
}

const blocks = (bs: Block[] | undefined) => (bs ? blocksHtml(withoutFigures(bs)) : '');

/** 問題の文を全部つなげた HTML */
function problemHtml(p: Problem): Html {
  const parts: Html[] = [p.title, p.source];
  if (p.layout === 'instant') {
    parts.push(blocks(p.stem));
    const c = p.choice;
    if (c.layout === 'table') parts.push(...c.head, ...c.options.flatMap((o) => o.cells));
    else parts.push(...c.options.map((o) => o.html));
    if (p.hint) parts.push(p.hint.title, blocks(p.hint.blocks));
    // ヒントに並べるカード：用語と、設定（fields）で出す項目（カードの文字は HTML でないので書き換えて入れる）
    for (const t of p.cards ?? []) {
      const c = CARD_BY_TERM[t];
      if (c) parts.push(...[c.term, ...(CARD_SECTION?.fields ?? []).flatMap((f) => fieldTexts(c, f))].map(escape));
    }
    parts.push(blocks(p.explanation));
  } else {
    parts.push(blocks(p.body));
    for (const q of p.questions) {
      parts.push(q.prompt);
      for (const it of q.inputs) parts.push(it.label, it.heading, it.model, ...(it.options ?? []));
    }
    parts.push(blocks(p.summary));
    if (p.explanation) {
      parts.push(...p.explanation.intro);
      for (const g of p.explanation.groups) parts.push(g.title, ...g.entries.map((e) => blocks(e.blocks)), blocks(g.after));
    }
  }
  return parts.join(' ');
}

const cache = new Map<string, string>();

function textFor(p: Problem): string {
  let t = cache.get(p.id);
  if (t === undefined) {
    t = norm(textOf(problemHtml(p)));
    cache.set(p.id, t);
  }
  return t;
}

/** 入れた文字を、探す語の並びにする（空なら探していない） */
export function searchWords(query: string): string[] {
  return norm(query).split(/\s+/).filter(Boolean);
}

/** 問題に語が全部含まれるか */
export function matches(p: Problem, words: string[]): boolean {
  const t = textFor(p);
  return words.every((w) => t.includes(w));
}

const cardCache = new Map<string, string>();

/** カードに語が全部含まれるか（用語と、設定の fields で出す項目） */
export function cardMatches(c: Card, words: string[]): boolean {
  let t = cardCache.get(c.term);
  if (t === undefined) {
    t = norm([c.term, ...(CARD_SECTION?.fields ?? []).flatMap((f) => fieldTexts(c, f))].join(' '));
    cardCache.set(c.term, t);
  }
  return words.every((w) => t.includes(w));
}
