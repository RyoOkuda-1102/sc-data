// 画面全体：上のタブ（notebook.json の sections の順）と、URL の # に応じた画面の切り替え
//   画面が変わったときの先頭へのスクロールは lib/route.ts、キー操作は lib/keys.ts で行う
import { useRef } from 'react';
import { trackTabHeight } from './lib/dom';
import { SECTIONS } from './lib/notebook';
import { go, useRoute } from './lib/route';
import CardsView from './views/CardsView';
import SectionView from './views/SectionView';

export default function App() {
  const { hash, section, problem } = useRoute();
  // 各タブで最後に見ていた場所（ほかのタブから戻ったときに開く）
  const last = useRef<Record<string, string>>({});
  last.current[section] = hash || section;

  return (
    <>
      <nav className="tabs" ref={trackTabHeight}>
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            id={'tab-' + s.id}
            aria-current={section === s.id}
            onClick={() => go(section === s.id ? s.id : (last.current[s.id] ?? s.id))}
          >
            {s.label}
          </button>
        ))}
      </nav>
      <main>
        {SECTIONS.map((s) =>
          s.kind === 'cards' ? (
            <CardsView key={s.id} section={s} active={section === s.id} />
          ) : (
            <SectionView key={s.id} section={s} active={section === s.id} problem={problem?.section === s.id ? problem : undefined} />
          ),
        )}
      </main>
    </>
  );
}
