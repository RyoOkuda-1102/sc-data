// 出来上がりのHTMLを、ふだん開いている場所へ上書きコピーする（Macで使う）
//   コピー先：~/Desktop/SC/セキスペ過去問.html
//   別の場所にしたいときは、環境変数 SC_EXPORT にパスを入れて実行する
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';

const src = new URL('../dist/セキスペ過去問.html', import.meta.url);
const dest = process.env.SC_EXPORT || join(homedir(), 'Desktop', 'SC', 'セキスペ過去問.html');
if (!existsSync(dirname(dest))) mkdirSync(dirname(dest), { recursive: true });
copyFileSync(src, dest);
console.log('上書きしました：' + dest);
