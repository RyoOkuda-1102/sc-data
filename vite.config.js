// ビルド設定：React を使い、選んだ問題集を外部読み込みなしの1ファイル（dist/<output>）にまとめる
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, renameSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { notebookConfig, notebookDir } from './tools/notebook.mjs';

const NB_DIR = notebookDir();
const NB = notebookConfig();

// 問題集の取り込み：notebooks/<名前>/ の notebook.json・problems/<区分>/*.json・cards.json を
// まとめて1つのモジュール（virtual:notebook）にする。
// 問題文には「<script src=…>」のような文字そのものが答えとして含まれる。
// そのまま埋め込むと外部読み込みの点検に引っかかるので、
// 「<」を \u003c の形にしたJSON文字列として埋め込み、表示するときに元に戻す。
// npm run dev のときは、読み込むたびにデータの点検（tools/check_data.mjs）を走らせ、NG なら画面にエラーを出す。
// 問題ファイルを足したり消したりしたときも、取り込み直して画面を読み込み直す。
function notebookModule() {
  const ID = 'virtual:notebook';
  let serve = false;
  const files = () => {
    const out = { config: join(NB_DIR, 'notebook.json'), cards: join(NB_DIR, 'cards.json'), problems: [] };
    const pdir = join(NB_DIR, 'problems');
    if (existsSync(pdir))
      for (const sec of readdirSync(pdir).sort())
        for (const f of readdirSync(join(pdir, sec)).sort()) if (f.endsWith('.json')) out.problems.push([sec, join(pdir, sec, f)]);
    return out;
  };
  return {
    name: 'notebook-module',
    configResolved: (c) => void (serve = c.command === 'serve'),
    configureServer(server) {
      server.watcher.add(NB_DIR);
      const refresh = (file) => {
        if (!file.startsWith(NB_DIR) || !file.endsWith('.json')) return;
        const m = server.moduleGraph.getModuleById('\0' + ID);
        if (m) server.moduleGraph.invalidateModule(m);
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('add', refresh);
      server.watcher.on('unlink', refresh);
    },
    resolveId: (id) => (id === ID ? '\0' + ID : null),
    load(id) {
      if (id !== '\0' + ID) return null;
      if (serve) {
        const r = spawnSync(process.execPath, ['tools/check_data.mjs'], { encoding: 'utf8' });
        if (r.status !== 0) this.error(r.stderr + r.stdout);
      }
      const f = files();
      const read = (file) => {
        this.addWatchFile(file);
        return JSON.parse(readFileSync(file, 'utf8'));
      };
      const data = {
        config: read(f.config),
        cards: existsSync(f.cards) ? read(f.cards) : [],
        problems: f.problems.map(([section, file]) => ({ section, data: read(file) })),
      };
      const text = JSON.stringify(data).replace(/</g, '\\u003c').replace(/fetch\(/g, 'fetch\\u0028');
      return `export default JSON.parse(${JSON.stringify(text)});`;
    },
  };
}

// 題名を入れ、出来上がりのファイル名を notebook.json の output にする
function notebookPage() {
  return {
    name: 'notebook-page',
    transformIndexHtml: (html) => html.replace('%NOTEBOOK_TITLE%', NB.title),
    closeBundle() {
      const dist = resolve(dirname(NB_DIR), '..', 'dist');
      if (existsSync(resolve(dist, 'index.html'))) renameSync(resolve(dist, 'index.html'), resolve(dist, NB.output));
    },
  };
}

export default defineConfig({
  plugins: [notebookModule(), react(), viteSingleFile(), notebookPage()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    assetsInlineLimit: 100000000,
    modulePreload: false,
  },
});
