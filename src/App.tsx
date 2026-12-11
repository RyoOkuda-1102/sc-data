// 画面全体：上のタブ（notebook.json の sections の順）と、URL の # に応じた画面の切り替え
//   タブは左から 1〜9 キーでも押せる。タブの並びの右端に、使い方と、キー操作のオン・オフ（キーボードのある画面だけ）
//   画面が変わったときの先頭へのスクロールは lib/route.ts、キー操作は lib/keys.ts で行う
import { useRef } from 'react';
import Help from './components/Help';
import Kbd from './components/Kbd';
import { trackTabHeight } from './lib/dom';
import { applyKeysSetting, KEYS_SETTING } from './lib/keys';
import { SECTIONS } from './lib/notebook';
import { go, useRoute } from './lib/route';
import { useStored } from './lib/storage';
import CardsView from './views/CardsView';
import SectionView from './views/SectionView';

export default function App() {
  const { hash, section, problem, review } = useRoute();
  // 各タブで最後に見ていた場所（ほかのタブから戻ったときに開く）
  const last = useRef<Record<string, string>>({});
  last.current[section] = hash || section;
  const [keysOn, setKeysOn] = useStored(KEYS_SETTING, true);
  const helpRef = useRef<HTMLDialogElement>(null);
  const toggleKeys = () => {
    setKeysOn(!keysOn);
    applyKeysSetting(!keysOn);
  };

  return (
    <>
      <nav className="tabs" ref={trackTabHeight}>
        {SECTIONS.map((s, i) => (
          <button
            key={s.id}
            id={'tab-' + s.id}
            data-key={i < 9 ? String(i + 1) : undefined}
            aria-current={section === s.id}
            onClick={() => go(section === s.id ? s.id : (last.current[s.id] ?? s.id))}
          >
            {s.label}
            {i < 9 && <Kbd k={String(i + 1)} />}
          </button>
        ))}
        <span className="tabtools">
          <button className="helpbtn" aria-label="使い方" onClick={() => helpRef.current?.showModal()}>
            <span className="long">使い方</span>
            <span className="short">?</span>
          </button>
          <button className="keysw" aria-pressed={keysOn} onClick={toggleKeys}>
            キー操作 {keysOn ? 'ON' : 'OFF'}
          </button>
        </span>
      </nav>
      <Help dialogRef={helpRef} />
      <main>
        {SECTIONS.map((s) =>
          s.kind === 'cards' ? (
            <CardsView key={s.id} section={s} active={section === s.id} />
          ) : (
            <SectionView key={s.id} section={s} active={section === s.id} problem={problem?.section === s.id ? problem : undefined} review={review} />
          ),
        )}
      </main>
    </>
  );
}
