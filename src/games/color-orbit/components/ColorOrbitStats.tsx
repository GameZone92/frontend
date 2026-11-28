import { useMemo } from 'react';
import { StatTile, StatsPanel, formatMoney } from '../../core';
import { useColorOrbitStore } from '../store/colorOrbitStore';

export function ColorOrbitStats() {
  const status = useColorOrbitStore((s) => s.status);
  const totalStake = useColorOrbitStore((s) => s.totalStake);
  const road = useColorOrbitStore((s) => s.road);
  const history = useColorOrbitStore((s) => s.history);

  const sincePearl = useMemo(() => road.indexOf('pearl'), [road]);
  const bestPayout = useMemo(() => history.reduce((m, r) => Math.max(m, r.payout), 0), [history]);

  return (
    <StatsPanel live={status !== 'idle'}>
      <StatTile
        label="Staked"
        value={`$${formatMoney(totalStake)}`}
        tone={totalStake > 0 ? 'success' : 'muted'}
        hint="Next bet"
      />
      <StatTile
        label="Since a pearl"
        value={road.length === 0 ? '—' : sincePearl < 0 ? `${road.length}+` : String(sincePearl)}
        tone={road.length > 0 ? 'info' : 'muted'}
        hint="Spins"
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
