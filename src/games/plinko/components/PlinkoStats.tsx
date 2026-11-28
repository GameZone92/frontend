import { StatTile, StatsPanel, formatMoney, formatMultiplier } from '../../core';
import { usePlinkoStore } from '../store/plinkoStore';
import { riskLabel } from '../utils/plinko';

export function PlinkoStats() {
  const activeBalls = usePlinkoStore((s) => s.activeBalls);
  const risk = usePlinkoStore((s) => s.risk);
  const rows = usePlinkoStore((s) => s.rows);
  const lastResult = usePlinkoStore((s) => s.lastResult);
  const history = usePlinkoStore((s) => s.history);

  const inFlight = activeBalls > 0;
  const lastMultiplier = lastResult?.multiplier ?? 0;
  const lastPayout = lastResult?.payout ?? 0;
  const bestMultiplier = history.reduce((m, r) => Math.max(m, r.multiplier), 0);
  const wins = history.filter((r) => r.outcome === 'win').length;

  return (
    <StatsPanel live={inFlight}>
      <StatTile
        label="In flight"
        value={String(activeBalls)}
        tone={inFlight ? 'pink' : 'muted'}
        hint={`${riskLabel(risk)} risk · ${rows} rows`}
      />
      <StatTile
        label="Last mult"
        value={lastResult ? formatMultiplier(lastMultiplier) : '—'}
        tone={lastMultiplier >= 10 ? 'gold' : lastMultiplier > 1 ? 'success' : 'muted'}
        hint={lastResult ? `Slot ${lastResult.slotIndex + 1}` : 'No drops yet'}
      />
      <StatTile
        label="Last payout"
        value={lastResult ? `$${formatMoney(lastPayout)}` : '—'}
        tone={lastResult?.kind === 'win' ? 'success' : 'muted'}
        hint={
          lastResult
            ? lastResult.kind === 'win'
              ? 'Cashed in'
              : 'Below stake'
            : 'Drop a ball to start'
        }
      />
      <StatTile
        label="Best ever"
        value={bestMultiplier > 0 ? formatMultiplier(bestMultiplier) : '—'}
        tone={bestMultiplier > 0 ? 'accent' : 'muted'}
        hint={
          history.length > 0
            ? `${wins} win${wins === 1 ? '' : 's'} · ${history.length} drop${history.length === 1 ? '' : 's'}`
            : 'No drops yet'
        }
      />
    </StatsPanel>
  );
}
