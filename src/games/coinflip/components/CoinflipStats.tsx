import { StatTile, StatsPanel, formatMoney, formatMultiplier } from '../../core';
import { useCoinflipStore } from '../store/coinflipStore';

export function CoinflipStats() {
  const status = useCoinflipStore((s) => s.status);
  const multiplier = useCoinflipStore((s) => s.multiplier);
  const steps = useCoinflipStore((s) => s.steps);
  const bet = useCoinflipStore((s) => s.bet);
  const history = useCoinflipStore((s) => s.history);

  const isLive = status === 'playing' || status === 'flipping';
  const cashOutValue = isLive ? bet * multiplier : 0;
  const profit = cashOutValue - (isLive ? bet : 0);
  const bestMultiplier = history.reduce((m, r) => Math.max(m, r.multiplier), 0);

  return (
    <StatsPanel live={isLive}>
      <StatTile
        label="Multiplier"
        value={formatMultiplier(multiplier)}
        tone={multiplier > 1 ? 'gold' : 'muted'}
        hint={isLive ? 'Compounded' : 'Running mult'}
      />
      <StatTile
        label="Profit"
        value={`${profit >= 0 ? '+' : '−'}$${formatMoney(Math.abs(profit))}`}
        tone={profit > 0 ? 'gold' : 'muted'}
        hint={isLive ? `Cash $${formatMoney(cashOutValue)}` : 'On cash-out'}
      />
      <StatTile
        label="Streak"
        value={String(steps)}
        tone={steps > 0 ? 'success' : 'muted'}
        hint={isLive ? 'Correct calls' : 'In current round'}
      />
      <StatTile
        label="Best ever"
        value={bestMultiplier > 0 ? formatMultiplier(bestMultiplier) : '—'}
        tone={bestMultiplier > 0 ? 'accent' : 'muted'}
        hint={
          history.length > 0
            ? `Across ${history.length} round${history.length === 1 ? '' : 's'}`
            : 'No rounds yet'
        }
      />
    </StatsPanel>
  );
}
