// どの問題集をビルドするか：環境変数 NOTEBOOK。無ければ notebooks/ にある唯一のフォルダ
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export function notebookDir() {
  const base = join(ROOT, 'notebooks');
  const all = readdirSync(base).filter((d) => existsSync(join(base, d, 'notebook.json')));
  const name = process.env.NOTEBOOK || (all.length === 1 ? all[0] : '');
  if (!name || !all.includes(name)) {
    throw new Error(`問題集を NOTEBOOK=<名前> で指定してください（${all.join('・')}）`);
  }
  return join(base, name);
}

export function notebookConfig() {
  return JSON.parse(readFileSync(join(notebookDir(), 'notebook.json'), 'utf8'));
}
