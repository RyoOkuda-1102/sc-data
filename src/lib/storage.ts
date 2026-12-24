// ブラウザへの保存。キーは「<storage>:<区分>:<名前>」。古いキーからの引き継ぎと、使わないキーの片付けもここで行う
import { useEffect, useState } from 'react';
import { NOTEBOOK, SECTIONS, SETS } from './notebook';
import { redirect } from './route';
import { SYNC_EXTERNAL_EVENT, isSyncedStorageName, markSyncDirty } from './sync';
import type { RandomRun } from './types';

const key = (name: string) => `${NOTEBOOK.storage}:${name}`;

export function load<T>(name: string, fallback: T): T {
  try {
    return (JSON.parse(localStorage.getItem(key(name)) ?? 'null') as T) ?? fallback;
  } catch {
    return fallback;
  }
}

/** 保存する。同期する記録ならその場で送る（later なら次の送信に一緒に送る） */
export function save(name: string, value: unknown, later = false): void {
  try {
    localStorage.setItem(key(name), JSON.stringify(value));
    if (isSyncedStorageName(name)) markSyncDirty(later);
  } catch {
    /* 保存できなくても画面は動かす */
  }
}

/** 保存される状態。set すると保存もする */
export function useStored<T>(name: string, fallback: T): [T, (v: T, later?: boolean) => void] {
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
    (v, later) => {
      setValue(v);
      save(name, v, later);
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

/** 前の作りで4つに分けて保存していたランダムの出題を、1つの記録（<区分>:randomRun）へ写す（まだ無いときだけ。古いキーは消さない） */
export function migrateRandomRun(): void {
  for (const { id } of SECTIONS) {
    const order = load<string[]>(`${id}:random`, []);
    if (!order.length || localStorage.getItem(key(`${id}:randomRun`)) !== null) continue;
    const run: RandomRun = {
      startedAt: 0, // 始めた時刻は分からない。ほかの端末で始めた出題があれば、そちらを残す
      picked: load(`${id}:randomPicked`, []),
      order,
      answers: load(`${id}:randomAnswers`, {}),
      at: load(`${id}:randomAt`, order[0]),
    };
    save(`${id}:randomRun`, run);
  }
}
