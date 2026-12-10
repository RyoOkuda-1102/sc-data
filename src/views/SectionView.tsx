// 区分の画面：問題を開いていなければ一覧、開いていればその問題（形は区分の layout で決まる）
import { useEffect } from 'react';
import Toc from '../components/Toc';
import GradedProblem from '../layouts/GradedProblem';
import InstantProblem from '../layouts/InstantProblem';
import ScoreBar from '../components/ScoreBar';
import { useStored } from '../lib/storage';
import type { Problem, ProblemSection } from '../lib/types';

interface Props {
  section: ProblemSection;
  active: boolean;
  problem?: Problem;
}

export default function SectionView({ section, active, problem }: Props) {
  const p = active ? problem : undefined;
  // 各問の最初の解答が正解だったか（1：正解、0：不正解）。すぐ正誤が出る形の区分で使う
  const [result, setResult] = useStored<Record<string, 0 | 1>>(`${section.id}:result`, {});

  // 問題を開いているときは body に印を付ける（その形専用のレイアウトになる）
  useEffect(() => {
    if (!active) return;
    document.body.classList.toggle('open-' + section.layout, !!p);
    return () => document.body.classList.remove('open-' + section.layout);
  }, [active, p, section.layout]);

  const record = (id: string, ok: boolean) => {
    if (!(id in result)) setResult({ ...result, [id]: ok ? 1 : 0 });
  };

  return (
    <div className={'view v-' + section.layout} hidden={!active}>
      {section.layout === 'instant' && <ScoreBar result={result} onReset={() => setResult({})} />}
      {!p && <Toc section={section} />}
      {p?.layout === 'instant' && <InstantProblem key={p.id} p={p} section={section} onRecord={record} active={active} />}
      {p?.layout === 'graded' && <GradedProblem key={p.id} p={p} section={section} active={active} />}
    </div>
  );
}
