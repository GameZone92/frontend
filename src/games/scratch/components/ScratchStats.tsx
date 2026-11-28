import { StatTile, StatsPanel, formatMoney, formatMultiplier } from '../../core';
import { useScratchStore } from '../store/scratchStore';

export function ScratchStats() {
  const status = useScratchStore((s) => s.status);
  const cells = useScratchStore((s) => s.cells);
  const bet = useScratchStore((s) => s.bet);
  const lastResult = useScratchStore((s) => s.lastResult);
  const history = useScratchStore((s) => s.history);

  const isScratching = status === 'scratching';
  const revealedCount = cells.filter((c) => c.revealed).length;
  const total = cells.length || 9;
  const lastMultiplier = lastResult?.multiplier ?? 0;
  const lastPayout = lastResult?.payout ?? 0;
  const bestMultiplier = history.reduce((m, r) => Math.max(m, r.multiplier), 0);
  const wins = history.filter((r) => r.outcome === 'win').length;

  return (
    <StatsPanel live={isScratching}>
      <StatTile
        label="Revealed"
        value={isScratching ? `${revealedCount}/${total}` : '—'}
        tone={isScratching ? 'pink' : 'muted'}
        hint={isScratching ? 'Panels scratched' : 'Buy a card first'}
      />
      <StatTile
        label="Last mult"
        value={lastResult ? formatMultiplier(lastMultiplier) : '—'}
        tone={lastMultiplier >= 25 ? 'gold' : lastMultiplier > 1 ? 'success' : 'muted'}
        hint={isScratching ? `Bet $${formatMoney(bet)}` : 'On last card'}
      />
      <StatTile
        label="Last payout"
        value={lastResult ? `$${formatMoney(lastPayout)}` : '—'}
        tone={lastPayout > (lastResult?.bet ?? 0) ? 'success' : 'muted'}
        hint={
          lastResult
            ? lastResult.kind === 'win'
              ? 'Cashed in'
              : 'No match'
            : 'Buy a card first'
        }
      />
      <StatTile
        label="Best ever"
        value={bestMultiplier > 0 ? formatMultiplier(bestMultiplier) : '—'}
        tone={bestMultiplier > 0 ? 'accent' : 'muted'}
        hint={
          history.length > 0
            ? `${wins} win${wins === 1 ? '' : 's'} · ${history.length} card${history.length === 1 ? '' : 's'}`
            : 'No cards yet'
        }
      />
    </StatsPanel>
  );
}
