// ボタンに対応するキーの表示（例：次［→］）。マウス・トラックパッドの画面だけに出す（CSS の .kbd）
//   キーの割り当て自体は、ボタンの data-key（lib/keys.ts）
export default function Kbd({ k }: { k: string }) {
  return (
    <kbd className="kbd" aria-hidden="true">
      {k}
    </kbd>
  );
}
