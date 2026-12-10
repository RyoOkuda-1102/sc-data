// 一覧：まとまり（試験回など）ごとに開閉できる
//   toc が remember なら開いたものを覚える。open ならいつも全部開いている
import { fill, groupBySet } from '../lib/notebook';
import { go } from '../lib/route';
import { useStored } from '../lib/storage';
import type { ProblemSection } from '../lib/types';

export default function Toc({ section }: { section: ProblemSection }) {
  const [open, setOpen] = useStored<Record<string, 0 | 1>>(`${section.id}:toc`, {});
  const groups = groupBySet(section.id);
  if (!groups.length) return <p className="sub">まだ解説なし</p>;
  const remember = section.toc === 'remember';
  return (
    <div className="toc">
      {groups.map(([set, problems]) => (
        <details
          key={set.id}
          open={remember ? !!open[set.id] : true}
          onToggle={(e) => remember && setOpen({ ...open, [set.id]: e.currentTarget.open ? 1 : 0 })}
        >
          <summary>
            {set.label}（{problems.length}問）
          </summary>
          <ul>
            {problems.map((p) => (
              <li key={p.id} tabIndex={0} data-id={p.id} onClick={() => go(p.id)} onKeyDown={(e) => e.key === 'Enter' && go(p.id)}>
                <span>{fill(set.listLabel ?? section.listLabel, { no: p.no, title: p.title })}</span>
                <span className="sub" style={{ margin: 0 }}>
                  →
                </span>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  );
}
