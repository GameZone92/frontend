import { useMemo } from 'react';
import { StatTile, StatsPanel, formatMoney } from '../../core';
import { isDemoSession } from '../../core/platform';
import { useParityStore } from '../store/parityStore';

export function ParityStats() {
  const status = useParityStore((s) => s.status);
  const road = useParityStore((s) => s.road);
  const isDemo = isDemoSession();
  const history = useParityStore((s) => (isDemo ? s.demoHistory : s.history));

  const stats = useMemo(() => {
    if (road.length === 0) {
      return { greenPct: 0, redPct: 0, violetPct: 0, hotNumber: null, hotHits: 0 };
    }

    let greenCount = 0;
    let redCount = 0;
    let violetCount = 0;
    const numCounts: Record<number, number> = {};

    road.forEach((r) => {
      if (r.colors.includes('green')) greenCount++;
      if (r.colors.includes('red')) redCount++;
      if (r.colors.includes('violet')) violetCount++;
      numCounts[r.number] = (numCounts[r.number] ?? 0) + 1;
    });

    let hotNumber: number | null = null;
    let maxHits = 0;
    Object.entries(numCounts).forEach(([numStr, count]) => {
      if (count > maxHits) {
        maxHits = count;
        hotNumber = Number(numStr);
      }
    });

    const total = road.length;
    return {
      greenPct: Math.round((greenCount / total) * 100),
      redPct: Math.round((redCount / total) * 100),
      violetPct: Math.round((violetCount / total) * 100),
      hotNumber,
      hotHits: maxHits,
    };
  }, [road]);

  const bestPayout = useMemo(
    () => history.reduce((m, r) => Math.max(m, r.payout), 0),
    [history],
  );

  return (
    <StatsPanel live={status !== 'settled'}>
      <StatTile
        label="Green Trend"
        value={`${stats.greenPct}%`}
        tone="success"
        hint={`Last ${road.length} rounds`}
      />
      <StatTile
        label="Red Trend"
        value={`${stats.redPct}%`}
        tone="danger"
        hint={`Last ${road.length} rounds`}
      />
      <StatTile
        label="Violet (0 & 5)"
        value={`${stats.violetPct}%`}
        tone="accent"
        hint="Dual bonus hits"
      />
      <StatTile
        label="Hot Number"
        value={stats.hotNumber !== null ? `#${stats.hotNumber}` : '—'}
        tone="gold"
        hint={stats.hotHits > 0 ? `${stats.hotHits} hits` : 'Most drawn'}
      />
      <StatTile
        label="Rounds Staked"
        value={String(history.length)}
        tone={history.length > 0 ? 'info' : 'muted'}
        hint="By you"
      />
      <StatTile
        label="Best Payout"
        value={bestPayout > 0 ? `$${formatMoney(bestPayout)}` : '—'}
        tone={bestPayout > 0 ? 'accent' : 'muted'}
        hint="Largest win"
      />
    </StatsPanel>
  );
}

