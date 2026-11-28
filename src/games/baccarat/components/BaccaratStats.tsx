import { useMemo } from 'react';
import { StatTile, StatsPanel, formatMoney } from '../../core';
import { useBaccaratStore } from '../store/baccaratStore';
import { MULTIPLIER } from '../utils/baccarat';
import type { BaccaratBetKey } from '../types';

const BET_KEYS: BaccaratBetKey[] = ['player', 'banker', 'tie'];

export function BaccaratStats() {
  const status = useBaccaratStore((s) => s.status);
  const bets = useBaccaratStore((s) => s.bets);
  const totalStake = useBaccaratStore((s) => s.totalStake);
  const history = useBaccaratStore((s) => s.history);

  const maxPayout = useMemo(() => {
    let max = 0;
    for (const key of BET_KEYS) {
      max += (bets[key] ?? 0) * MULTIPLIER[key];
    }
    return Math.round(max * 100) / 100;
  }, [bets]);

  const bestPayout = useMemo(
    () => history.reduce((m, r) => Math.max(m, r.payout), 0),
    [history],
  );

  return (
    <StatsPanel live={status === 'dealing'}>
      <StatTile
        label="Total stake"
        value={`$${formatMoney(totalStake)}`}
        tone={totalStake > 0 ? 'success' : 'muted'}
        hint="On the felt"
      />
      <StatTile
        label="Max payout"
        value={maxPayout > 0 ? `$${formatMoney(maxPayout)}` : '—'}
        tone={maxPayout > 0 ? 'gold' : 'muted'}
        hint="If every zone hits"
      />
      <StatTile
        label="Rounds"
        value={String(history.length)}
        tone={history.length > 0 ? 'info' : 'muted'}
        hint="Session history"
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
