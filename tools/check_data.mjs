// データの点検：notebook.json・問題・カードの形と食い違いを確かめる。NG があればビルドを止める
//   node tools/check_data.mjs              点検だけ
//   node tools/check_data.mjs --sort-cards カードを「分野の順 → 語の五十音順」に並べ直してから点検
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { ROOT, notebookDir } from './notebook.mjs';

const DIR = notebookDir();
const ng = [];
const warn = [];
const where = (f) => relative(ROOT, f);
const isStr = (v) => typeof v === 'string' && v.length > 0;
// 条件が成り立たなければ NG を記録する。成り立ったかを返す（if (!need(…)) continue のように使う）
const need = (cond, msg) => {
  if (!cond) ng.push(msg);
  return !!cond;
};
const isObj = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
// 配列でなければ NG を出して空の配列として扱う（形が崩れていても点検を最後まで続けるため）
const list = (v, msg) => (Array.isArray(v) ? v : (msg && ng.push(msg), []));
// JSON として読めなければ NG を出して fallback を返す
function read(f, fallback = null) {
  try {
    return JSON.parse(readFileSync(f, 'utf8'));
  } catch (e) {
    ng.push(`${where(f)}: 読めない（${e.message}）`);
    return fallback;
  }
}

// ---------- notebook.json ----------
const nbRead = read(join(DIR, 'notebook.json'));
const nb = isObj(nbRead) ? nbRead : (ng.push('notebook.json: 中身がオブジェクトでない'), {});
for (const k of ['title', 'output', 'storage']) need(isStr(nb[k]), `notebook.json: ${k} がない`);
if (nb.choiceKeys !== undefined) need(isObj(nb.choiceKeys) && Object.values(nb.choiceKeys).every((k) => isStr(k) && k.length === 1), 'notebook.json: choiceKeys は「選択肢の名前: 1文字のキー」');
if (nb.removedStorage !== undefined) need(Array.isArray(nb.removedStorage) && nb.removedStorage.every(isStr), 'notebook.json: removedStorage は文字の配列');
const sets = new Map();
for (const s of list(nb.sets, 'notebook.json: sets が配列でない')) {
  if (!need(isObj(s), `notebook.json: sets の書き方が違う ${JSON.stringify(s)}`)) continue;
  need(isStr(s.id) && isStr(s.label) && typeof s.order === 'number', `notebook.json: sets の書き方が違う ${JSON.stringify(s)}`);
  need(!sets.has(s.id), `notebook.json: sets の id が重複 ${s.id}`);
  sets.set(s.id, s);
}
// 分類の見出し：全部の分類を、どれか1つの見出しに1回ずつ入れる（入れ忘れた分類は、ランダムの画面で選べなくなる）
if (nb.categoryGroups !== undefined) {
  const groups = list(nb.categoryGroups, 'notebook.json: categoryGroups が配列でない');
  need(groups.every((g) => isObj(g) && isStr(g.label) && Array.isArray(g.categories)), 'notebook.json: categoryGroups の書き方が違う');
  const inside = groups.flatMap((g) => g?.categories ?? []);
  need(JSON.stringify([...inside].sort()) === JSON.stringify([...(nb.categories ?? [])].sort()), 'notebook.json: categoryGroups に、categories の全部の分類を1回ずつ入れる');
}
const sections = new Map();
for (const s of list(nb.sections, 'notebook.json: sections が配列でない')) {
  if (!need(isObj(s) && isStr(s.id), `notebook.json: sections の書き方が違う ${JSON.stringify(s)}`)) continue;
  need(!sections.has(s.id), `notebook.json: sections の id が重複 ${s.id}`);
  sections.set(s.id, s);
  if (s.kind === 'problems') {
    need(['instant', 'graded'].includes(s.layout), `notebook.json: ${s.id} の layout は instant か graded`);
    need(isStr(s.listLabel), `notebook.json: ${s.id} に listLabel がない`);
    if (s.review !== undefined) need(isStr(s.review) && s.layout === 'instant', `notebook.json: ${s.id} の review は instant の区分に文字で書く`);
    if (s.byCategory !== undefined)
      need(isObj(s.byCategory) && ['setLabel', 'label', 'listLabel'].every((k) => isStr(s.byCategory[k])) && s.layout === 'instant', `notebook.json: ${s.id} の byCategory は instant の区分に setLabel・label・listLabel を文字で書く`);
    if (s.cardsTitle !== undefined) need(isStr(s.cardsTitle) && s.layout === 'instant', `notebook.json: ${s.id} の cardsTitle は instant の区分に文字で書く`);
  } else if (need(s.kind === 'cards' && Array.isArray(s.groups), `notebook.json: ${s.id} の kind が違う`)) {
    // カードを開いたときに出す項目：key はカードのどの項目か、type はその形（text＝文字、list＝文字の配列、links＝カードへのリンクの語の配列）
    const FIELD_TYPE = { reading: 'text', gloss: 'text', meaning: 'list', related: 'links' };
    const fields = list(s.fields, `notebook.json: ${s.id} の fields（カードに出す項目の並び）が配列でない`);
    for (const f of fields) {
      if (!need(isObj(f) && isStr(f.label), `notebook.json: ${s.id} の fields に label がない ${JSON.stringify(f)}`)) continue;
      need(f.key in FIELD_TYPE, `notebook.json: ${s.id} の fields の key が違う ${f.key}（${Object.keys(FIELD_TYPE).join('・')}）`);
      need(!(f.key in FIELD_TYPE) || f.type === FIELD_TYPE[f.key], `notebook.json: ${s.id} の fields の ${f.key} の type は ${FIELD_TYPE[f.key]}`);
    }
    need(new Set(fields.map((f) => f?.key)).size === fields.length, `notebook.json: ${s.id} の fields に同じ key が2回ある`);
  }
}
const categories = nb.categories === undefined ? [] : list(nb.categories, 'notebook.json: categories が配列でない');
need(categories.every(isStr) && new Set(categories).size === categories.length, 'notebook.json: categories は重複のない文字の配列');
const cardSection = [...sections.values()].find((s) => s.kind === 'cards');

// ---------- 部品 ----------
const TONES = ['reason', 'think', 'must', 'wrong', 'terms', 'review', 'aim', 'note', 'comment'];
function checkItems(items, at) {
  for (const it of list(items, `${at}: items が配列でない`)) {
    if (typeof it === 'string') continue;
    if (!need(isObj(it) && isStr(it.html), `${at}: 箇条書きの1行の形が違う`)) continue;
    checkItems(it.children, at);
  }
}
function checkBlocks(blocks, at) {
  list(blocks, `${at}: 部品の並びが配列でない`).forEach((b, i) => {
    const a = `${at}[${i}]`;
    switch (b?.type) {
      case 'html':
      case 'figure':
        return need(typeof b.html === 'string', `${a}: html がない`);
      case 'text':
        need(typeof b.text === 'string', `${a}: text がない`);
        return need(b.tone === undefined || TONES.includes(b.tone), `${a}: tone が違う ${b.tone}`);
      case 'list':
        return checkItems(b.items, a);
      case 'section':
        need(isStr(b.title), `${a}: 見出しがない`);
        return checkBlocks(b.blocks, a);
      case 'notes':
        need(isStr(b.title) && TONES.includes(b.tone), `${a}: title か tone が違う`);
        return need(list(b.items, `${a}: items が配列でない`).every(isStr), `${a}: items が文字の配列でない`);
      case 'glossary':
        need(isStr(b.title) && TONES.includes(b.tone), `${a}: title か tone が違う`);
        return need(list(b.terms, `${a}: terms が配列でない`).every((t) => isObj(t) && isStr(t.term) && isStr(t.desc)), `${a}: 用語と説明の対が違う`);
      default:
        ng.push(`${a}: 知らない部品 ${b?.type}`);
    }
  });
}

// ---------- 問題 ----------
const problems = new Map();
const pdir = join(DIR, 'problems');
for (const sec of existsSync(pdir) ? readdirSync(pdir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) : []) {
  const s = sections.get(sec);
  if (!need(s?.kind === 'problems', `problems/${sec}: notebook.json の sections に無い区分`)) continue;
  for (const f of readdirSync(join(pdir, sec)).filter((f) => f.endsWith('.json'))) {
    const file = join(pdir, sec, f);
    for (const p of [read(file)].flat()) {
      if (!need(isObj(p), `${where(file)}: 問題がオブジェクトでない`)) continue;
      const id = `${sec}-${p.set}-${p.no}`;
      const at = `${where(file)} ${id}`;
      need(sets.has(p.set), `${at}: notebook.json の sets に無いまとまり ${p.set}`);
      need(Number.isInteger(p.no), `${at}: no が整数でない`);
      need(isStr(p.title) && isStr(p.source), `${at}: title か source がない`);
      need(!problems.has(id), `${at}: id が重複`);
      need(p.category === undefined || categories.includes(p.category), `${at}: 分類 ${p.category} が notebook.json の categories に無い`);
      problems.set(id, p);
      if (s.layout === 'instant') checkInstant(p, at);
      else checkGraded(p, at);
    }
  }
}

// 分類：一覧を分類ごとに並べる区分（byCategory）と、1問でも付けた区分は、全部の問題に付ける（付け忘れを防ぐ）
for (const sec of sections.keys()) {
  const ps = [...problems].filter(([id]) => id.startsWith(`${sec}-`));
  if (sections.get(sec).byCategory !== undefined || ps.some(([, p]) => p.category !== undefined)) for (const [id, p] of ps) need(p.category !== undefined, `${id}: category（分類）がない`);
}

function checkInstant(p, at) {
  checkBlocks(p.stem, at + ' stem');
  checkBlocks(p.explanation, at + ' explanation');
  if (p.hint !== undefined) {
    need(isObj(p.hint) && isStr(p.hint.title), `${at}: hint の title がない`);
    checkBlocks(p.hint?.blocks, at + ' hint');
  }
  // カード：名前の並び（重複なし）。ヒントの「用語の解説」に裏面を並べるので、ヒントのある問題にだけ書く
  const names = p.cards === undefined ? [] : list(p.cards, `${at}: cards が配列でない`);
  need(names.every(isStr), `${at}: cards がカードの名前（文字）の並びでない`);
  need(new Set(names).size === names.length, `${at}: cards に同じカードが2回ある`);
  need(p.cards === undefined || names.length > 0, `${at}: cards が空（カードが無いなら cards を書かない）`);
  need(p.cards === undefined || p.hint !== undefined, `${at}: cards があるのに hint が無い（カードはヒントに出す）`);
  const c = isObj(p.choice) ? p.choice : (ng.push(`${at}: choice がない`), {});
  need(['list', 'table', 'raw'].includes(c.layout), `${at}: choice.layout が違う`);
  const options = list(c.options, `${at}: choice.options が配列でない`);
  const labels = options.map((o) => o?.label);
  need(labels.length >= 2 && new Set(labels).size === labels.length, `${at}: 選択肢が足りないか、記号が重複`);
  need(labels.includes(c.answer), `${at}: 正解 ${c.answer} が選択肢に無い`);
  if (c.layout === 'table') {
    const cols = list(c.head, `${at}: 表の見出し（choice.head）が配列でない`).length;
    need(options.every((o) => Array.isArray(o?.cells) && o.cells.length === cols), `${at}: 表の列の数が見出しと合わない`);
  }
  // タイトル（一覧に出る）が答えを示さないこと：正解の選択肢の文を含まない。問題文に無い、正解の選択肢の一部でもない
  const answer = options.find((o) => o?.label === c.answer);
  const answerText = plain([answer?.html ?? '', ...(answer?.cells ?? [])].join(' '));
  const stemText = plain((Array.isArray(p.stem) ? p.stem : []).map((b) => b?.html ?? '').join(' '));
  const title = plain(String(p.title ?? '')).replace(/（\d+回）$/, '');
  if (answerText.length >= 2) need(!title.includes(answerText), `${at}: タイトルに正解の選択肢「${answerText}」が入っている`);
  if (title) need(!answerText.includes(title) || stemText.includes(title), `${at}: タイトル「${title}」が正解の選択肢の一部で、答えが分かる`);
}

/** HTML を、比べるための文字だけにする */
function plain(h) {
  return h
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function checkGraded(p, at) {
  checkBlocks(p.body, at + ' body');
  checkBlocks(p.summary, at + ' summary');
  const keys = [];
  for (const g of list(p.questions, `${at}: questions が配列でない`)) {
    if (!need(isObj(g) && isStr(g.head) && [1, 2].includes(g.level), `${at}: 設問の head か level が違う`)) continue;
    for (const it of list(g.inputs, `${at}: 設問 ${g.head} の inputs が配列でない`)) {
      if (!need(isObj(it), `${at}: 解答欄の形が違う`)) continue;
      keys.push(it.key);
      need(isStr(it.key) && isStr(it.label) && isStr(it.heading), `${at}: 解答欄 ${it.key} の key・label・heading`);
      need(['select', 'short', 'long'].includes(it.type), `${at}: 解答欄 ${it.key} の type が違う`);
      need(typeof it.points === 'number', `${at}: 解答欄 ${it.key} の points がない`);
      need(it.type !== 'select' || (Array.isArray(it.options) && it.options.length >= 2), `${at}: 解答欄 ${it.key} の options が足りない`);
      need(Array.isArray(it.accept) && isStr(it.model), `${at}: 解答欄 ${it.key} の accept か model がない`);
    }
  }
  need(keys.length && new Set(keys).size === keys.length, `${at}: 解答欄が無いか、key が重複`);
  if (p.explanation === undefined) return;
  const ex = isObj(p.explanation) ? p.explanation : (ng.push(`${at}: explanation の形が違う`), {});
  need(list(ex.intro, `${at}: explanation.intro が配列でない`).every(isStr), `${at}: explanation.intro が文字の配列でない`);
  const seen = [];
  for (const g of list(ex.groups, `${at}: explanation.groups が配列でない`)) {
    if (!need(isObj(g) && isStr(g.title), `${at}: 解説のまとまりに title がない`)) continue;
    for (const e of list(g.entries, `${at} 解説 ${g.title}: entries が配列でない`)) {
      if (!need(isObj(e), `${at} 解説 ${g.title}: 解答欄ごとの解説の形が違う`)) continue;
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
  let cards = list(read(cardFile, []), 'cards.json: 中身が配列でない');
  const groups = cardSection?.groups ?? [];
  const collator = new Intl.Collator('ja');
  const order = (a, b) => groups.indexOf(a?.group) - groups.indexOf(b?.group) || collator.compare(String(a?.term), String(b?.term));
  if (process.argv.includes('--sort-cards')) {
    cards = cards.slice().sort(order);
    writeFileSync(cardFile, JSON.stringify(cards, null, 1) + '\n');
    console.log('カードを並べ直しました');
  }
  const norm = (s) => s.normalize('NFKC').toLowerCase().replace(/[\s・\-/_（）()]/g, '');
  const terms = new Map();
  cards.forEach((c, i) => {
    const at = `cards.json ${c?.term ?? i + 1 + '枚目'}`;
    if (!need(isObj(c), `${at}: カードの形が違う`)) return;
    need(isStr(c.term) && typeof c.gloss === 'string', `${at}: term か gloss がない`);
    need(groups.includes(c.group), `${at}: 分野 ${c.group} が notebook.json の groups に無い`);
    need(!('points' in c), `${at}: points（試験のポイント）は使わない。意味に入れる`);
    for (const k of ['meaning', 'related', 'from']) need(Array.isArray(c[k]), `${at}: ${k} が配列でない`);
    need(c.meaning?.length > 0, `${at}: 解説がない`);
    // 解説の1項目：文字か、{ text, items }（下の段。同じ形で何段でも）
    const item = (t, where) => {
      if (typeof t === 'string') return need(t.trim() !== '', `${at}: 解説の${where}が空`);
      if (!need(isObj(t) && isStr(t.text) && Array.isArray(t.items) && t.items.length > 0, `${at}: 解説の${where}の形が違う（文字か、text と items）`)) return;
      const extra = Object.keys(t).filter((k) => k !== 'text' && k !== 'items');
      need(!extra.length, `${at}: 解説の「${t.text}」に知らない項目 ${extra.join('・')}`);
      t.items.forEach((u, n) => item(u, `「${t.text}」の${n + 1}つ目`));
    };
    list(c.meaning).forEach((t, n) => item(t, `${n + 1}つ目`));
    for (const id of list(c.from)) need(problems.has(id), `${at}: 出典の問題 ${id} が無い`);
    const n = norm(String(c.term ?? ''));
    need(!terms.has(n), `${at}: 「${terms.get(n)}」と重複（表記ゆれを含む）`);
    terms.set(n, c.term);
  });
  const firstUnsorted = cards.findIndex((c, i) => i > 0 && order(cards[i - 1], c) > 0);
  need(firstUnsorted < 0, `cards.json: 並び順が崩れている（${cards[firstUnsorted]?.term} のあたり）。npm run sort-cards で直す`);
  // 問題の cards の名前は、カードの用語と同じ書き方にする（違うと、その問題でカードが出ない）
  const termSet = new Set(cards.map((c) => c?.term));
  for (const [id, p] of problems)
    for (const t of Array.isArray(p.cards) ? p.cards : []) need(termSet.has(t), `${id}: cards の「${t}」に当たるカードが無い`);
  // カードの出典の問題が cards を持つなら、そのカードを含める
  for (const c of cards) {
    const p = problems.get(list(c?.from)[0]);
    if (Array.isArray(p?.cards)) need(p.cards.includes(c.term), `cards.json ${c.term}: 出典の問題 ${c.from[0]} の cards に入っていない`);
  }
}

// ---------- 結果 ----------
for (const w of warn) console.log('注意 ' + w);
for (const m of ng.slice(0, 50)) console.error('NG ' + m);
if (ng.length > 50) console.error(`…ほか ${ng.length - 50}件`);
console.log(ng.length ? `データの点検：NG ${ng.length}件` : `データの点検：OK（問題 ${problems.size}問）`);
process.exit(ng.length ? 1 : 0);
