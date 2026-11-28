import { useMemo } from 'react';
import { StatTile, StatsPanel, formatMoney } from '../../core';
import { useFishPrawnCrabStore } from '../store/fishPrawnCrabStore';
import { SYMBOLS, SYMBOL_LABEL, hitsOf } from '../utils/fishPrawnCrab';

export function FishPrawnCrabStats() {
  const phase = useFishPrawnCrabStore((s) => s.phase);
  const totalStake = useFishPrawnCrabStore((s) => s.totalStake);
  const road = useFishPrawnCrabStore((s) => s.road);
  const history = useFishPrawnCrabStore((s) => s.history);

  const hottest = useMemo(() => {
    const dice = road.flatMap((r) => r.dice);
    return dice.length > 0
      ? SYMBOLS.reduce((best, symbol) => (hitsOf(symbol, dice) > hitsOf(best, dice) ? symbol : best))
      : null;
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
        label="Most rolled"
        value={hottest ? SYMBOL_LABEL[hottest] : '—'}
        tone={hottest ? 'info' : 'muted'}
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
