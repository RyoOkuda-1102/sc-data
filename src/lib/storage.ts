// ブラウザへの保存。キーは「<storage>:<区分>:<名前>」。古いキーからの引き継ぎと、使わないキーの片付けもここで行う
import { useEffect, useState } from 'react';
import { NOTEBOOK, SETS } from './notebook';
import { redirect } from './route';
import { SYNC_EXTERNAL_EVENT, isSyncedStorageName, markSyncDirty } from './sync';

const key = (name: string) => `${NOTEBOOK.storage}:${name}`;

export function load<T>(name: string, fallback: T): T {
  try {
    return (JSON.parse(localStorage.getItem(key(name)) ?? 'null') as T) ?? fallback;
  } catch {
    return fallback;
  }
}

export function save(name: string, value: unknown): void {
  try {
    localStorage.setItem(key(name), JSON.stringify(value));
    if (isSyncedStorageName(name)) markSyncDirty();
  } catch {
    /* 保存できなくても画面は動かす */
  }
}

/** 保存される状態。set すると保存もする */
export function useStored<T>(name: string, fallback: T): [T, (v: T) => void] {
  const [value, setValue] = useState<T>(() => load(name, fallback));
  useEffect(() => {
    const onExternal = (e: Event) => {
      const names = (e as CustomEvent<{ names?: string[] }>).detail?.names;
      if (!names || names.includes(name)) setValue(load(name, fallback));
    };
    addEventListener(SYNC_EXTERNAL_EVENT, onExternal);
    return () => removeEventListener(SYNC_EXTERNAL_EVENT, onExternal);
  }, [name, fallback]);
  return [
    value,
    (v) => {
      setValue(v);
      save(name, v);
    },
  ];
}

/** 古いキーの記録を新しいキーへ写す（新しいキーがまだ無いときだけ。古いキーは消さない） */
export function migrateLegacyStorage(): void {
  const label2id = Object.fromEntries(Object.values(SETS).map((s) => [s.label, s.id]));
  for (const m of NOTEBOOK.legacyStorage ?? []) {
    try {
      const old = localStorage.getItem(m.from);
      if (old === null || localStorage.getItem(key(m.to)) !== null) continue;
      const data = JSON.parse(old) as Record<string, unknown>;
      const fix = (k: string) => (m.keys === 'id' ? redirect(k) : m.keys === 'setLabel' ? (label2id[k] ?? k) : k);
      save(m.to, Object.fromEntries(Object.entries(data).map(([k, v]) => [fix(k), v])));
    } catch {
      /* 読めない記録は引き継がない */
    }
  }
}

/** もう使わない保存キーを消す（notebook.json の removedStorage） */
export function removeObsoleteStorage(): void {
  for (const k of NOTEBOOK.removedStorage ?? []) {
    try {
      localStorage.removeItem(k);
    } catch {
      /* 消せなくても画面は動かす */
    }
  }
}
