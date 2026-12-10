// 中身の部品を HTML にする。部品の種類ごとに書き方が決まり、並びはデータの順のまま
//   画面では、入れ物の要素にこの HTML をそのまま入れる
import type { Block, Html, Item, Term, Tone } from './types';

/** HTML として表示する文字の & < > を書き換える */
export const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const list = (items: Html[]) => '<ul>' + items.map((t) => `<li>${t}</li>`).join('') + '</ul>';

function item(it: Item): Html {
  return typeof it === 'string' ? it : it.html + list(it.children.map(item));
}

function term(t: Term): Html {
  const reading = t.reading === undefined ? '' : `<span class="yomi">（${t.reading}）</span>`;
  return t.term + reading + list(t.lines.map(item));
}

/** 見た目の種類 → CSSのクラス。ここに無い種類のメモは「小見出し＋箇条書き」で書く */
const TONE_CLASS: Partial<Record<Tone, string>> = {
  reason: 'xs xr',
  think: 'xs xt',
  must: 'xs xe',
  wrong: 'xs xw',
  terms: 'xs xy',
  review: 'xk2',
  note: 'bnote',
  comment: 'bcm',
};

function block(b: Block): Html {
  switch (b.type) {
    case 'html':
    case 'figure':
      return b.html;
    case 'text': {
      const cls = b.tone && TONE_CLASS[b.tone];
      return (cls ? `<div class="${cls}">` : '<div>') + escape(b.text) + '</div>';
    }
    case 'list':
      return list(b.items.map(item));
    case 'terms':
      return list(b.terms.map(term));
    case 'section':
      return `<h2>${b.title}</h2>` + blocksHtml(b.blocks);
    case 'notes': {
      const cls = TONE_CLASS[b.tone];
      const body = list(b.items);
      return cls ? `<div class="${cls}"><b>${escape(b.title)}</b>${body}</div>` : `<h3>${escape(b.title)}</h3>${body}`;
    }
    case 'glossary':
      return (
        `<div class="${TONE_CLASS[b.tone] ?? ''}"><b>${escape(b.title)}</b><dl>` +
        b.terms.map((t) => `<dt>${t.term}</dt><dd>${t.desc}</dd>`).join('') +
        '</dl></div>'
      );
  }
}

export function blocksHtml(blocks: Block[]): Html {
  return blocks.map(block).join('');
}

/** 入れ物の要素に部品を入れるための props */
export const html = (s: Html) => ({ dangerouslySetInnerHTML: { __html: s } });
