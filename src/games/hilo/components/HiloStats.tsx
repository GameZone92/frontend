import { useMemo } from 'react';
import { StatTile, StatsPanel, formatMoney, formatMultiplier } from '../../core';
import { useHiloStore } from '../store/hiloStore';

export function HiloStats() {
  const status = useHiloStore((s) => s.status);
  const multiplier = useHiloStore((s) => s.multiplier);
  const steps = useHiloStore((s) => s.steps);
  const bet = useHiloStore((s) => s.bet);
  const history = useHiloStore((s) => s.history);

  const isPlaying = status === 'playing';
  const cashOutValue = isPlaying ? bet * multiplier : 0;
  const profitOnCashout = cashOutValue - (isPlaying ? bet : 0);

  const bestMultiplier = useMemo(
    () => history.reduce((m, r) => Math.max(m, r.multiplier), 0),
    [history],
  );

  return (
    <StatsPanel live={isPlaying}>
      <StatTile
        label="Multiplier"
        value={formatMultiplier(multiplier)}
        tone={multiplier > 1 ? 'info' : 'muted'}
        hint={isPlaying ? 'Compounded' : 'Running mult'}
      />
      <StatTile
        label="Profit"
        value={`${profitOnCashout >= 0 ? '+' : '−'}$${formatMoney(Math.abs(profitOnCashout))}`}
        tone={profitOnCashout > 0 ? 'gold' : 'muted'}
        hint={isPlaying ? `Cash $${formatMoney(cashOutValue)}` : 'On cash-out'}
      />
      <StatTile
        label="Steps"
        value={String(steps)}
        tone={steps > 0 ? 'success' : 'muted'}
        hint={isPlaying ? 'Correct this round' : 'In current round'}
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
