// 問題の画面の「一覧」：その区分の一覧へ戻る。Esc キーでも押せる（data-key。lib/keys.ts）
import { go } from '../lib/route';
import Kbd from './Kbd';

export default function BackToListButton({ section, className }: { section: string; className: string }) {
  return (
    <button className={className} data-key="Escape" onClick={() => go(section)}>
      一覧<Kbd k="Esc" />
    </button>
  );
}
