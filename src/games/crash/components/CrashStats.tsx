import { StatTile, StatsPanel, formatMoney, formatMultiplier } from '../../core';
import { useCrashStore } from '../store/crashStore';

/** Session stats computed from the stored round history. */
export function CrashStats() {
  const history = useCrashStore((s) => s.history);
  const status = useCrashStore((s) => s.status);

  const placed = history.filter((r) => r.bet > 0);
  const wins = placed.filter((r) => r.cashedOutAt != null);
  const winRate = placed.length > 0 ? (wins.length / placed.length) * 100 : 0;
  const bestCashout = wins.reduce((m, r) => Math.max(m, r.cashedOutAt ?? 0), 0);
  const profit = placed.reduce((acc, r) => acc + r.payout - r.bet, 0);
  const maxCrash = history.reduce((m, r) => Math.max(m, r.crashPoint), 0);
  const avgCrash =
    history.length > 0 ? history.reduce((a, r) => a + r.crashPoint, 0) / history.length : 0;

  return (
    <StatsPanel live={status === 'running'} columns={4}>
      <StatTile label="Rounds" value={String(placed.length)} hint={`${history.length} rounds seen`} />
      <StatTile
        label="Win rate"
        value={placed.length > 0 ? `${winRate.toFixed(0)}%` : '—'}
        tone="info"
        hint={`${wins.length} cashed out`}
      />
      <StatTile
        label="Best cash-out"
        value={bestCashout > 0 ? formatMultiplier(bestCashout) : '—'}
        tone="gold"
        hint={history.length > 0 ? `Max crash ${formatMultiplier(maxCrash)}` : undefined}
      />
      <StatTile
        label="Total profit"
        value={`${profit < 0 ? '−' : '+'}$${formatMoney(Math.abs(profit))}`}
        tone={profit > 0 ? 'success' : profit < 0 ? 'danger' : 'muted'}
        hint={history.length > 0 ? `Avg crash ${formatMultiplier(avgCrash)}` : undefined}
      />
    </StatsPanel>
  );
}
