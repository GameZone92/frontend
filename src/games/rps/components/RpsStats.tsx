import { useMemo } from 'react';
import {
  StatTile,
  StatsPanel,
  formatMoney,
  formatMultiplier,
} from '../../core';
import { useRpsRuns } from '../history';
import { useRpsStore } from '../store/rpsStore';
import { countOutcomes } from '../utils/rps';

export function RpsStats() {
  const status = useRpsStore((s) => s.status);
  const multiplier = useRpsStore((s) => s.multiplier);
  const throws = useRpsStore((s) => s.throws);
  const bet = useRpsStore((s) => s.bet);
  const history = useRpsRuns();

  const isLive = status !== 'idle';
  const cashOutValue = isLive ? bet * multiplier : 0;
  const profit = cashOutValue - (isLive ? bet : 0);
  const { wins, draws } = countOutcomes(throws);

  const bestMultiplier = useMemo(
    () => history.reduce((m, r) => Math.max(m, r.multiplier), 0),
    [history],
  );

  return (
    <StatsPanel live={isLive}>
      <StatTile
        label="Multiplier"
        value={formatMultiplier(multiplier)}
        tone={multiplier > 1 ? 'info' : 'muted'}
        hint={isLive ? 'This run' : 'Running mult'}
      />
      <StatTile
        label="Profit"
        value={`${profit >= 0 ? '+' : '−'}$${formatMoney(Math.abs(profit))}`}
        tone={profit > 0 ? 'gold' : 'muted'}
        hint={isLive ? `Cash $${formatMoney(cashOutValue)}` : 'On cash-out'}
      />
      <StatTile
        label="Wins"
        value={String(wins)}
        tone={wins > 0 ? 'success' : 'muted'}
        hint={
          draws > 0
            ? `${draws} draw${draws === 1 ? '' : 's'} this run`
            : isLive
              ? 'This run'
              : 'Last run'
        }
      />
      <StatTile
        label="Best ever"
        value={bestMultiplier > 0 ? formatMultiplier(bestMultiplier) : '—'}
        tone={bestMultiplier > 0 ? 'accent' : 'muted'}
        hint={
          history.length > 0
            ? `Across ${history.length} run${history.length === 1 ? '' : 's'}`
            : 'No runs yet'
        }
      />
    </StatsPanel>
  );
}
