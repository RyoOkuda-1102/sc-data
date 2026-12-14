// 画面全体：上のタブ（notebook.json の sections の順）と、URL の # に応じた画面の切り替え
//   画面が変わったときの先頭へのスクロールは lib/route.ts、キー操作は lib/keys.ts で行う
import { useRef } from 'react';
import Help from './components/Help';
import Tabs from './components/Tabs';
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
      <Tabs
        current={section}
        onPick={(id) => go(section === id ? id : (last.current[id] ?? id))}
        keysOn={keysOn}
        onToggleKeys={toggleKeys}
        onHelp={() => helpRef.current?.showModal()}
        navRef={trackTabHeight}
      />
      <main>
        {SECTIONS.map((s) =>
          s.kind === 'cards' ? (
            <CardsView key={s.id} section={s} active={section === s.id} />
          ) : (
            <SectionView key={s.id} section={s} active={section === s.id} problem={problem?.section === s.id ? problem : undefined} review={review} />
          ),
        )}
      </main>
      <Help dialogRef={helpRef} />
    </>
  );
}
