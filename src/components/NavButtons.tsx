// 「← 前の問題／次の問題 →」：押せない方もその場に残し、グレーにして押せなくする
//   ← → キーでも押せる（data-key。lib/keys.ts）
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
      <button className={prevClass} data-key="ArrowLeft" disabled={!prev} onClick={() => go(prev)}>
        ← 前{tail}
      </button>
      <button className={nextClass} data-key="ArrowRight" disabled={!next} onClick={() => go(next)}>
        次{tail} →
      </button>
    </>
  );
}
