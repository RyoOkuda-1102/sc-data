/// <reference types="vite/client" />

// vite.config.js が作る、問題集のまとめ（notebook.json・問題・カード）
declare module 'virtual:notebook' {
  import type { Card, GradedProblem, InstantProblem, Notebook } from './lib/types';
  type Problem = InstantProblem | GradedProblem;
  const data: {
    config: Notebook;
    cards: Card[];
    // 問題のファイルの中身（id・区分は読み込むときに付ける）
    problems: { section: string; data: Problem | Problem[] }[];
  };
  export default data;
}
