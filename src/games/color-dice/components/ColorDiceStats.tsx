import { useMemo } from 'react';
import { StatTile, StatsPanel, formatMoney } from '../../core';
import { useColorDiceStore } from '../store/colorDiceStore';
import { useColorDiceRounds } from '../hooks/useColorDiceRounds';

export function ColorDiceStats() {
  const status = useColorDiceStore((s) => s.status);
  const totalStake = useColorDiceStore((s) => s.totalStake);
  const road = useColorDiceStore((s) => s.road);
  const history = useColorDiceRounds();

  const sparks = useMemo(() => road.filter((r) => r.spark).length, [road]);
  const bestPayout = useMemo(() => history.reduce((m, r) => Math.max(m, r.payout), 0), [history]);

  return (
    <StatsPanel live={status !== 'idle'}>
      <StatTile
        label="On the board"
        value={`$${formatMoney(totalStake)}`}
        tone={totalStake > 0 ? 'success' : 'muted'}
        hint="Next bet"
      />
      <StatTile
        label="Sparks"
        value={road.length > 0 ? `${sparks} / ${road.length}` : '—'}
        tone={sparks > 0 ? 'info' : 'muted'}
        hint={`Last ${road.length} rolls`}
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
