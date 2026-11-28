import { useMemo } from 'react';
import { StatTile, StatsPanel, formatMoney } from '../../core';
import { useSicBoStore } from '../store/sicboStore';
import { sizeOf } from '../utils/sicbo';

export function SicBoStats() {
  const phase = useSicBoStore((s) => s.phase);
  const totalStake = useSicBoStore((s) => s.totalStake);
  const road = useSicBoStore((s) => s.road);
  const history = useSicBoStore((s) => s.history);

  /** How many of the latest rolls in a row came up on the same side. */
  const streak = useMemo(() => {
    const first = road[0] ? sizeOf(road[0].dice) : null;
    if (!first) return null;
    let count = 0;
    for (const r of road) {
      if (sizeOf(r.dice) !== first) break;
      count += 1;
    }
    return { size: first, count };
  }, [road]);

  const bestPayout = useMemo(() => history.reduce((m, r) => Math.max(m, r.payout), 0), [history]);

  return (
    <StatsPanel live={phase === 'rolling'}>
      <StatTile
        label="On the board"
        value={`$${formatMoney(totalStake)}`}
        tone={totalStake > 0 ? 'success' : 'muted'}
        hint="This round"
      />
      <StatTile
        label="Streak"
        value={streak ? `${streak.count}× ${streak.size === 'small' ? 'Small' : streak.size === 'big' ? 'Big' : 'Triple'}` : '—'}
        tone={streak ? 'info' : 'muted'}
        hint="Latest rolls in a row"
      />
      <StatTile
        label="Rounds"
        value={String(history.length)}
        tone={history.length > 0 ? 'info' : 'muted'}
        hint="With a stake"
      />
      <StatTile
        label="Best ever"
        value={bestPayout > 0 ? `$${formatMoney(bestPayout)}` : '—'}
        tone={bestPayout > 0 ? 'accent' : 'muted'}
        hint="Largest payout"
      />
    </StatsPanel>
  );
}
