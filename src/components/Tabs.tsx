// 上のタブ（notebook.json の sections の順）。左から 1〜9 キーでも押せる
//   右端に、使い方と、キー操作のオン・オフのスイッチ（キーボードのある広い画面だけ）
import type { Ref } from 'react';
import { SECTIONS } from '../lib/notebook';
import Kbd from './Kbd';

interface Props {
  current: string; // 今のタブの区分
  onPick: (section: string) => void;
  keysOn: boolean;
  onToggleKeys: () => void;
  onHelp: () => void;
  onSync: () => void;
  navRef?: Ref<HTMLElement>;
}

export default function Tabs({ current, onPick, keysOn, onToggleKeys, onHelp, onSync, navRef }: Props) {
  return (
    <nav className="tabs" ref={navRef}>
      {SECTIONS.map((s, i) => (
        <button key={s.id} id={'tab-' + s.id} data-key={i < 9 ? String(i + 1) : undefined} aria-current={current === s.id} onClick={() => onPick(s.id)}>
          {s.label}
          {s.tabNote && <span className="tabnote">{s.tabNote}</span>}
          {i < 9 && <Kbd k={String(i + 1)} />}
        </button>
      ))}
      <span className="tabtools">
        <button className="syncbtn" aria-label="記録の同期" onClick={onSync}>
          同期
        </button>
        <button className="helpbtn" aria-label="使い方" onClick={onHelp}>
          <span className="long">使い方</span>
          <span className="short">?</span>
        </button>
        <button className="keysw" role="switch" aria-checked={keysOn} onClick={onToggleKeys}>
          キー操作
          <span className="sw" aria-hidden="true" />
        </button>
      </span>
    </nav>
  );
}
