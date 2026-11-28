import { RecentResults, formatMultiplier, useIsDemoSession, type GameTagTone } from '../../core';
import { useChickenStore } from '../store/chickenStore';
import type { ChickenRound } from '../types';

const toneFor = (r: ChickenRound): GameTagTone =>
  r.outcome === 'loss' ? 'loss' : r.multiplier >= 10 ? 'gold' : 'win';

export function ChickenRecent() {
  const isDemo = useIsDemoSession();
  const demoHistory = useChickenStore((s) => s.demoHistory);
  const history = useChickenStore((s) => s.history);
  const activeHistory = isDemo ? demoHistory : history;

  return (
    <RecentResults
      items={activeHistory.slice(0, 7).map((r) => ({
        id: r.id,
        label: formatMultiplier(r.multiplier),
        tone: toneFor(r),
        title:
          r.outcome === 'win'
            ? `Cashed out at ${formatMultiplier(r.multiplier)} on lane ${r.lanesCleared}`
            : `Busted on lane ${r.lanesCleared + 1}`,
      }))}
    />
  );
}
