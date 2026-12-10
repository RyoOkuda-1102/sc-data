// 画面全体：上のタブと、URLの # に応じた画面の切り替え
//   #notes または #ex-…  → 科目A-Ⅱ
//   #b または #b-…       → 科目B
//   #cards               → フラッシュカード
import { useEffect, useRef, useState } from 'react';
import A2View from './A2View.jsx';
import BView from './BView.jsx';
import CardsView from './CardsView.jsx';
import { syncTabHeight } from './util.js';

function readHash() {
  return location.hash.slice(1);
}
function viewOf(h) {
  if (h === 'cards') return 'cards';
  if (h === 'b' || h.startsWith('b-')) return 'b';
  return 'notes';
}

export default function App() {
  const [hash, setHash] = useState(readHash);
  const view = viewOf(hash);
  // 各タブで最後に見ていた場所（タブを押したときに戻る先）
  const lastNotes = useRef('notes');
  const lastB = useRef('b');
  if (view === 'notes') lastNotes.current = hash || 'notes';
  if (view === 'b') lastB.current = hash;

  useEffect(() => {
    const on = () => setHash(readHash());
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);

  // 画面が変わったら一番上へ戻す
  useEffect(() => {
    window.scrollTo(0, 0);
    requestAnimationFrame(() => window.scrollTo(0, 0));
    syncTabHeight();
  }, [hash]);

  useEffect(() => {
    addEventListener('resize', syncTabHeight);
    return () => removeEventListener('resize', syncTabHeight);
  }, []);

  const go = (h) => {
    location.hash = h;
  };

  return (
    <>
      <nav className="tabs">
        <button id="tabEx" aria-current={view === 'notes'} onClick={() => view !== 'notes' && go(lastNotes.current)}>
          A-Ⅱ
        </button>
        <button id="tabB" aria-current={view === 'b'} onClick={() => go(view !== 'b' ? lastB.current : 'b')}>
          B
        </button>
        <button id="tabCards" aria-current={view === 'cards'} onClick={() => go('cards')}>
          フラッシュカード
        </button>
      </nav>
      <main>
        <A2View active={view === 'notes'} hash={hash} />
        <BView active={view === 'b'} hash={hash} />
        <CardsView active={view === 'cards'} />
      </main>
    </>
  );
}
