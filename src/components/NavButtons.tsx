// 「← 前の問題／次の問題 →」：押せない方もその場に残し、グレーにして押せなくする
import { useEffect } from 'react';
import { plainKey } from '../lib/dom';
import { go } from '../lib/route';

interface Props {
  prev: string;
  next: string;
  prevClass?: string;
  nextClass?: string;
  short?: boolean; // 狭い画面では「前」「次」だけにする
}

export default function NavButtons({ prev, next, prevClass = 'prevQ', nextClass = 'nextQ', short }: Props) {
  const tail = short ? <span className="lg">の問題</span> : 'の問題';
  return (
    <>
      <button className={prevClass} disabled={!prev} onClick={() => prev && go(prev)}>
        ← 前{tail}
      </button>
      <button className={nextClass} disabled={!next} onClick={() => next && go(next)}>
        次{tail} →
      </button>
    </>
  );
}

/** ← → キーで前後の問題へ */
export function useArrowKeys(active: boolean, prev: string, next: string) {
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (!plainKey(e)) return;
      const to = e.key === 'ArrowLeft' ? prev : e.key === 'ArrowRight' ? next : '';
      if (to) {
        e.preventDefault();
        go(to);
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [active, prev, next]);
}
