// 出来上がりのHTMLを、ふだん開いている場所へ上書きコピーする
//   コピー先：notebook.json の exportTo（~ はホームフォルダ）
//   別の場所にしたいときは、環境変数 SC_EXPORT にパスを入れて実行する
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { ROOT, notebookConfig } from './notebook.mjs';

const nb = notebookConfig();
const dest = (process.env.SC_EXPORT || nb.exportTo || '').replace(/^~(?=$|\/)/, homedir());
if (!dest) {
  console.error('コピー先がありません（notebook.json の exportTo か SC_EXPORT）');
  process.exit(1);
}
if (!existsSync(dirname(dest))) mkdirSync(dirname(dest), { recursive: true });
copyFileSync(join(ROOT, 'dist', nb.output), dest);
console.log('上書きしました：' + dest);
