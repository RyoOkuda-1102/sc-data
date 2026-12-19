// ビルド後の点検：出来上がりのHTMLに外部読み込みが無いことを確かめる（あれば失敗にする）
// 同期APIへのfetchだけは許可する。URLを直接書いたfetchは外部読み込みとして止める
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, notebookConfig } from './notebook.mjs';

const html = readFileSync(join(ROOT, 'dist', notebookConfig().output), 'utf8');
const rules = [
  [/<script[^>]+src=/i, '外部script'],
  [/<link[^>]+href=["']?(https?:)?\/\//i, '外部CSS・フォント'],
  [/@import/i, '@import'],
  [/url\(["']?(https?:)?\/\//i, 'CSSの外部url()'],
  [/<iframe/i, 'iframe'],
  [/<img[^>]+src=["']?(https?:)?\/\//i, '外部画像'],
  [/fetch\(\s*["'`]\s*(https?:)?\/\//i, 'URLを直接書いたfetch'],
];
let bad = 0;
for (const [re, name] of rules) {
  const lines = html.split('\n').map((l, n) => [n + 1, l]).filter(([, l]) => re.test(l));
  for (const [n, l] of lines) {
    const m = l.match(re);
    console.error(`NG ${name}: ${n}行目 …${l.slice(Math.max(0, m.index - 40), m.index + 60)}…`);
    bad++;
  }
}
console.log(bad ? `外部読み込み ${bad}件` : '外部読み込みなし');
process.exit(bad ? 1 : 0);
