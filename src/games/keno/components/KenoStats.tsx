import { StatTile, StatsPanel, formatMoney, formatMultiplier } from '../../core';
import { useKenoStore } from '../store/kenoStore';
import { maxMultiplier } from '../utils/keno';

export function KenoStats() {
  const status = useKenoStore((s) => s.status);
  const risk = useKenoStore((s) => s.risk);
  const roundRisk = useKenoStore((s) => s.roundRisk);
  const picks = useKenoStore((s) => s.picks);
  const roundPicks = useKenoStore((s) => s.roundPicks);
  const drawn = useKenoStore((s) => s.drawn);
  const revealCount = useKenoStore((s) => s.revealCount);
  const betInput = useKenoStore((s) => s.betInput);
  const bet = useKenoStore((s) => s.bet);
  const lastResult = useKenoStore((s) => s.lastResult);

  const isDrawing = status === 'drawing';

  const activeRisk = drawn.length > 0 ? roundRisk : risk;
  const activePicks = drawn.length > 0 ? roundPicks : picks;
  const activeBet = drawn.length > 0 ? bet : betInput;

  const maxMult = maxMultiplier(activeRisk, activePicks.length);
  const maxPayout = activeBet * maxMult;

  const revealedHits = (() => {
    if (drawn.length === 0 || revealCount === 0) return 0;
    const revealedSet = new Set(drawn.slice(0, revealCount));
    let h = 0;
    for (const p of activePicks) if (revealedSet.has(p)) h += 1;
    return h;
  })();

  const displayHits = lastResult && status === 'idle' ? lastResult.hits : revealedHits;

  return (
    <StatsPanel live={isDrawing}>
      <StatTile
        label="Picks"
        value={`${activePicks.length}`}
        tone={activePicks.length > 0 ? 'info' : 'muted'}
        hint="Numbers selected"
      />
      <StatTile
        label="Hits"
        value={`${displayHits}`}
        tone={displayHits > 0 ? 'gold' : 'muted'}
        hint={
          activePicks.length > 0
            ? `of ${activePicks.length} pick${activePicks.length === 1 ? '' : 's'}`
            : 'no picks yet'
        }
      />
      <StatTile
        label="Max payout"
        value={maxMult > 0 ? formatMultiplier(maxMult) : '—'}
        tone={maxMult >= 10 ? 'accent' : maxMult > 1 ? 'info' : 'muted'}
        hint={maxPayout > 0 ? `$${formatMoney(maxPayout)} at top` : 'pick to see odds'}
      />
      <StatTile
        label="Risk"
        value={activeRisk.charAt(0).toUpperCase() + activeRisk.slice(1)}
        tone={activeRisk === 'high' ? 'danger' : activeRisk === 'low' ? 'success' : 'gold'}
        hint={
          activeRisk === 'high' ? 'Rare jackpots' : activeRisk === 'low' ? 'Frequent wins' : 'Balanced'
        }
      />
    </StatsPanel>
  );
}
