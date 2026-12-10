// ビルド後の点検：dist/セキスペ過去問.html に外部読み込みが無いことを確かめる（あれば失敗にする）
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../dist/セキスペ過去問.html', import.meta.url), 'utf8');
const rules = [
  [/<script[^>]+src=/i, '外部script'],
  [/<link[^>]+href=["']?(https?:)?\/\//i, '外部CSS・フォント'],
  [/@import/i, '@import'],
  [/url\(["']?(https?:)?\/\//i, 'CSSの外部url()'],
  [/<iframe/i, 'iframe'],
  [/<img[^>]+src=["']?(https?:)?\/\//i, '外部画像'],
  [/fetch\(/i, 'fetch'],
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
