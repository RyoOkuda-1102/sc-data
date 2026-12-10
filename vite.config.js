// ビルド設定：React を使い、出来上がりを外部読み込みなしの1ファイル（dist/セキスペ過去問.html）にまとめる
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));

// data/ のJSONの取り込み方
// 問題文には「<script src=…>」のような文字そのものが答えとして含まれる。
// そのまま埋め込むと外部読み込みの点検に引っかかるので、
// 「<」を < の形にしたJSON文字列として埋め込み、表示するときに元に戻す。
function dataJson() {
  const PREFIX = '\0scjson:';
  return {
    name: 'sc-data-json',
    enforce: 'pre',
    resolveId(source, importer) {
      if (!source.endsWith('.json') || !importer) return null;
      const file = resolve(dirname(importer), source);
      if (!file.includes('/data/')) return null;
      return PREFIX + file + '.mjs';
    },
    load(id) {
      if (!id.startsWith(PREFIX)) return null;
      const file = id.slice(PREFIX.length, -'.mjs'.length);
      this.addWatchFile(file);
      const text = JSON.stringify(JSON.parse(readFileSync(file, 'utf8')))
        .replace(/</g, '\\u003c')
        .replace(/fetch\(/g, 'fetch\\u0028');
      return `export default JSON.parse(${JSON.stringify(text)});`;
    },
  };
}

export default defineConfig({
  plugins: [dataJson(), react(), viteSingleFile()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    assetsInlineLimit: 100000000,
    modulePreload: false,
    // 入口のファイル名がそのまま出力名になる（dist/セキスペ過去問.html）
    rollupOptions: { input: resolve(ROOT, 'セキスペ過去問.html') },
  },
});
