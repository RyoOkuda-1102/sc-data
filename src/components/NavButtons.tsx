// 「前／次」：押せない方もその場に残し、グレーにして押せなくする
//   ← → キーでも押せる（data-key。lib/keys.ts）。キーはボタンの中に小さく出す
import { go } from '../lib/route';
import Kbd from './Kbd';

interface Props {
  prev: string;
  next: string;
  prevClass?: string;
  nextClass?: string;
}

export default function NavButtons({ prev, next, prevClass = 'prevQ', nextClass = 'nextQ' }: Props) {
  return (
    <>
      <button className={prevClass} data-key="ArrowLeft" disabled={!prev} onClick={() => go(prev)}>
        前<Kbd k="←" />
      </button>
      <button className={nextClass} data-key="ArrowRight" disabled={!next} onClick={() => go(next)}>
        次<Kbd k="→" />
      </button>
    </>
  );
}
