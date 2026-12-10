// データの点検：notebook.json・問題・カードの形と食い違いを確かめる。NG があればビルドを止める
//   node tools/check_data.mjs              点検だけ
//   node tools/check_data.mjs --sort-cards カードを「分野の順 → 語の五十音順」に並べ直してから点検
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { ROOT, notebookDir } from './notebook.mjs';

const DIR = notebookDir();
const ng = [];
const warn = [];
const read = (f) => JSON.parse(readFileSync(f, 'utf8'));
const where = (f) => relative(ROOT, f);
const isStr = (v) => typeof v === 'string' && v.length > 0;
const need = (cond, msg) => cond || ng.push(msg);

// ---------- notebook.json ----------
const nb = read(join(DIR, 'notebook.json'));
for (const k of ['title', 'output', 'storage']) need(isStr(nb[k]), `notebook.json: ${k} がない`);
const sets = new Map();
for (const s of nb.sets ?? []) {
  need(isStr(s.id) && isStr(s.label) && typeof s.order === 'number', `notebook.json: sets の書き方が違う ${JSON.stringify(s)}`);
  need(!sets.has(s.id), `notebook.json: sets の id が重複 ${s.id}`);
  sets.set(s.id, s);
}
const sections = new Map();
for (const s of nb.sections ?? []) {
  need(!sections.has(s.id), `notebook.json: sections の id が重複 ${s.id}`);
  sections.set(s.id, s);
  if (s.kind === 'problems') {
    need(['instant', 'graded'].includes(s.layout), `notebook.json: ${s.id} の layout は instant か graded`);
    need(isStr(s.listLabel), `notebook.json: ${s.id} に listLabel がない`);
    need(['remember', 'open'].includes(s.toc), `notebook.json: ${s.id} の toc は remember か open`);
  } else need(s.kind === 'cards' && Array.isArray(s.groups), `notebook.json: ${s.id} の kind が違う`);
}
const cardSection = [...sections.values()].find((s) => s.kind === 'cards');

// ---------- 部品 ----------
const TONES = ['reason', 'think', 'must', 'wrong', 'terms', 'review', 'aim', 'note', 'comment'];
function checkItems(items, at) {
  need(Array.isArray(items), `${at}: items が配列でない`);
  for (const it of items ?? []) {
    if (typeof it === 'string') continue;
    need(isStr(it?.html) && Array.isArray(it.children), `${at}: 箇条書きの1行の形が違う`);
    if (Array.isArray(it?.children)) checkItems(it.children, at);
  }
}
function checkBlocks(blocks, at) {
  if (!need(Array.isArray(blocks), `${at}: 部品の並びが配列でない`)) return;
  blocks.forEach((b, i) => {
    const a = `${at}[${i}]`;
    switch (b?.type) {
      case 'html':
      case 'figure':
        return need(typeof b.html === 'string', `${a}: html がない`);
      case 'text':
        return need(typeof b.text === 'string', `${a}: text がない`);
      case 'list':
        return checkItems(b.items, a);
      case 'section':
        need(isStr(b.title), `${a}: 見出しがない`);
        return checkBlocks(b.blocks, a);
      case 'terms':
        return b.terms.forEach((t) => {
          need(isStr(t.term), `${a}: 用語がない`);
          checkItems(t.lines, a);
        });
      case 'notes':
        need(isStr(b.title) && TONES.includes(b.tone), `${a}: title か tone が違う`);
        return need(Array.isArray(b.items) && b.items.every(isStr), `${a}: items が文字の配列でない`);
      case 'glossary':
        need(isStr(b.title) && TONES.includes(b.tone), `${a}: title か tone が違う`);
        return need(b.terms.every((t) => isStr(t.term) && isStr(t.desc)), `${a}: 用語と説明の対が違う`);
      default:
        ng.push(`${a}: 知らない部品 ${b?.type}`);
    }
  });
}

// ---------- 問題 ----------
const problems = new Map();
const pdir = join(DIR, 'problems');
for (const sec of existsSync(pdir) ? readdirSync(pdir) : []) {
  const s = sections.get(sec);
  if (!need(s?.kind === 'problems', `problems/${sec}: notebook.json の sections に無い区分`)) continue;
  for (const f of readdirSync(join(pdir, sec)).filter((f) => f.endsWith('.json'))) {
    const file = join(pdir, sec, f);
    for (const p of [read(file)].flat()) {
      const id = `${sec}-${p.set}-${p.no}`;
      const at = `${where(file)} ${id}`;
      need(sets.has(p.set), `${at}: notebook.json の sets に無いまとまり ${p.set}`);
      need(Number.isInteger(p.no), `${at}: no が整数でない`);
      need(isStr(p.title) && isStr(p.source), `${at}: title か source がない`);
      need(!problems.has(id), `${at}: id が重複`);
      problems.set(id, p);
      if (s.layout === 'instant') checkInstant(p, at);
      else checkGraded(p, at);
    }
  }
}

function checkInstant(p, at) {
  checkBlocks(p.stem, at + ' stem');
  checkBlocks(p.explanation, at + ' explanation');
  if (p.hint) checkBlocks(p.hint.blocks, at + ' hint');
  const c = p.choice ?? {};
  need(['list', 'table', 'raw'].includes(c.layout), `${at}: choice.layout が違う`);
  const labels = (c.options ?? []).map((o) => o.label);
  need(labels.length >= 2 && new Set(labels).size === labels.length, `${at}: 選択肢が足りないか、記号が重複`);
  need(labels.includes(c.answer), `${at}: 正解 ${c.answer} が選択肢に無い`);
  if (c.layout === 'table') need(c.options.every((o) => o.cells?.length === c.head?.length), `${at}: 表の列の数が見出しと合わない`);
}

function checkGraded(p, at) {
  checkBlocks(p.body, at + ' body');
  checkBlocks(p.summary, at + ' summary');
  const keys = [];
  for (const g of p.questions ?? []) {
    need(isStr(g.head) && [1, 2].includes(g.level), `${at}: 設問の head か level が違う`);
    for (const it of g.inputs ?? []) {
      keys.push(it.key);
      need(isStr(it.key) && isStr(it.label) && isStr(it.heading), `${at}: 解答欄 ${it.key} の key・label・heading`);
      need(['select', 'short', 'long'].includes(it.type), `${at}: 解答欄 ${it.key} の type が違う`);
      need(typeof it.points === 'number', `${at}: 解答欄 ${it.key} の points がない`);
      need(it.type !== 'select' || it.options?.length >= 2, `${at}: 解答欄 ${it.key} の options が足りない`);
      need(Array.isArray(it.accept) && isStr(it.model), `${at}: 解答欄 ${it.key} の accept か model がない`);
    }
  }
  need(keys.length && new Set(keys).size === keys.length, `${at}: 解答欄が無いか、key が重複`);
  if (!p.explanation) return;
  const seen = [];
  for (const g of p.explanation.groups ?? []) {
    for (const e of g.entries ?? []) {
      seen.push(e.key);
      need(keys.includes(e.key), `${at}: 解説の ${e.key} に当たる解答欄が無い`);
      checkBlocks(e.blocks, `${at} 解説 ${e.key}`);
    }
    checkBlocks(g.after ?? [], at + ' 解説');
  }
  const missing = keys.filter((k) => !seen.includes(k));
  need(!missing.length, `${at}: 解説の無い解答欄 ${missing.join('・')}`);
}

// ---------- カード ----------
const cardFile = join(DIR, 'cards.json');
if (existsSync(cardFile)) {
  let cards = read(cardFile);
  const groups = cardSection?.groups ?? [];
  const collator = new Intl.Collator('ja');
  const order = (a, b) => groups.indexOf(a.group) - groups.indexOf(b.group) || collator.compare(a.term, b.term);
  if (process.argv.includes('--sort-cards')) {
    cards = cards.slice().sort(order);
    writeFileSync(cardFile, JSON.stringify(cards, null, 1) + '\n');
    console.log('カードを並べ直しました');
  }
  const norm = (s) => s.normalize('NFKC').toLowerCase().replace(/[\s・\-/_（）()]/g, '');
  const terms = new Map();
  cards.forEach((c, i) => {
    const at = `cards.json ${c.term ?? i + '枚目'}`;
    need(isStr(c.term) && typeof c.gloss === 'string', `${at}: term か gloss がない`);
    need(groups.includes(c.group), `${at}: 分野 ${c.group} が notebook.json の groups に無い`);
    for (const k of ['meaning', 'points', 'related', 'from']) need(Array.isArray(c[k]), `${at}: ${k} が配列でない`);
    need(c.meaning?.length > 0, `${at}: 意味がない`);
    for (const id of c.from ?? []) need(problems.has(id), `${at}: 出典の問題 ${id} が無い`);
    const n = norm(c.term ?? '');
    need(!terms.has(n), `${at}: 「${terms.get(n)}」と重複（表記ゆれを含む）`);
    terms.set(n, c.term);
  });
  const firstUnsorted = cards.findIndex((c, i) => i > 0 && order(cards[i - 1], c) > 0);
  need(firstUnsorted < 0, `cards.json: 並び順が崩れている（${cards[firstUnsorted]?.term} のあたり）。npm run sort-cards で直す`);
  const missingRel = new Set(cards.flatMap((c) => c.related ?? []).filter((r) => !terms.has(norm(r))));
  if (missingRel.size) warn.push(`カードの関連に、カードが無い語が ${missingRel.size}個（${[...missingRel].slice(0, 8).join('・')}…）`);
}

// ---------- 結果 ----------
for (const w of warn) console.log('注意 ' + w);
for (const m of ng.slice(0, 50)) console.error('NG ' + m);
if (ng.length > 50) console.error(`…ほか ${ng.length - 50}件`);
console.log(ng.length ? `データの点検：NG ${ng.length}件` : `データの点検：OK（問題 ${problems.size}問）`);
process.exit(ng.length ? 1 : 0);
