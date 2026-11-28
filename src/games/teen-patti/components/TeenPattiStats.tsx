import { useMemo } from 'react';
import { StatTile, StatsPanel, formatMoney, useIsDemoSession } from '../../core';
import { useTeenPattiStore } from '../store/teenPattiStore';

export function TeenPattiStats() {
  const phase = useTeenPattiStore((s) => s.phase);
  const totalStake = useTeenPattiStore((s) => s.totalStake);
  const road = useTeenPattiStore((s) => s.road);
  const isDemo = useIsDemoSession();
  const realHistory = useTeenPattiStore((s) => s.history);
  const demoHistory = useTeenPattiStore((s) => s.demoHistory);
  const history = isDemo ? demoHistory : realHistory;

  const wins = useMemo(() => {
    const count = { a: 0, b: 0, tie: 0 };
    for (const r of road) count[r.winner] += 1;
    return count;
  }, [road]);

  const bestPayout = useMemo(
    () => history.reduce((m, r) => Math.max(m, r.payout), 0),
    [history],
  );

  return (
    <StatsPanel live={phase === 'dealing'}>
      <StatTile
        label="On the table"
        value={`$${formatMoney(totalStake)}`}
        tone={totalStake > 0 ? 'success' : 'muted'}
        hint="This round"
      />
      <StatTile
        label="A · B · Tie"
        value={road.length > 0 ? `${wins.a} · ${wins.b} · ${wins.tie}` : '—'}
        tone={road.length > 0 ? 'info' : 'muted'}
        hint={`Last ${road.length} rounds`}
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
