import { GameButton, GameHeading, StatTile, StatsPanel, formatMoney, useIsDemoSession } from '../../core';
import { slotEngine, totalsOf } from '../engine';
import { useSlotsSamuraiStore } from '../store/slotsSamuraiStore';

const CONFIG = slotEngine.config;
const pct = (x: number | null) => (x === null ? '—' : `${(x * 100).toFixed(2)}%`);

/** Statistics: overall, base game and Free Spins kept apart. */
export function SlotsSamuraiStats() {
  const isDemo = useIsDemoSession();
  const stats = useSlotsSamuraiStore((s) => (isDemo ? s.demoStats : s.stats));
  const live = useSlotsSamuraiStore((s) => s.game.state !== 'IDLE');
  const fsLive = useSlotsSamuraiStore((s) => s.game.freeSpins);
  const reset = useSlotsSamuraiStore((s) => s.resetStats);
  const totals = totalsOf(stats);
  const empty = stats.base.spins === 0;

  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-col gap-2">
        <GameHeading as="h3" variant="eyebrow">
          Overall {isDemo ? '(demo)' : ''}
        </GameHeading>
        <StatsPanel live={live} columns={4}>
          <StatTile label="Wagered" value={`$${formatMoney(totals.wagered)}`} tone={empty ? 'muted' : 'default'} hint={`${stats.base.spins} paid spins`} />
          <StatTile label="Won" value={`$${formatMoney(totals.won)}`} tone={totals.won > 0 ? 'success' : 'muted'} hint="Lines and free spins" />
          <StatTile
            label="Net"
            value={`${totals.net >= 0 ? '+' : '−'}$${formatMoney(Math.abs(totals.net))}`}
            tone={empty ? 'muted' : totals.net >= 0 ? 'success' : 'danger'}
            hint="Won − wagered"
          />
          <StatTile label="Your RTP" value={pct(totals.rtp)} tone="info" hint={`Theoretical ${(CONFIG.targetRtp * 100).toFixed(2)}%`} />
        </StatsPanel>
      </section>

      <section className="flex flex-col gap-2">
        <GameHeading as="h3" variant="eyebrow">
          Base game
        </GameHeading>
        <StatsPanel columns={4}>
          <StatTile label="Spins" value={String(stats.base.spins)} tone={empty ? 'muted' : 'info'} hint={`Hit rate ${pct(totals.hitRate)}`} />
          <StatTile label="Line wins" value={`$${formatMoney(stats.base.won)}`} tone={stats.base.won > 0 ? 'success' : 'muted'} hint={`${stats.base.hits} winning spins`} />
          <StatTile label="Biggest win" value={`$${formatMoney(stats.base.biggestWin)}`} tone={stats.base.biggestWin > 0 ? 'gold' : 'muted'} hint={`${stats.base.biggestWinX.toFixed(2)}× bet`} />
          <StatTile label="Free Spins rate" value={stats.base.spins ? `1 in ${Math.max(1, Math.round(stats.base.spins / Math.max(1, stats.freeSpins.rounds)))}` : '—'} tone="accent" hint="Spins per Free Spins round" />
        </StatsPanel>
      </section>

      <section className="flex flex-col gap-2">
        <GameHeading as="h3" variant="eyebrow">
          Free Spins
        </GameHeading>
        <StatsPanel columns={4}>
          <StatTile label="Rounds" value={String(stats.freeSpins.rounds)} tone={stats.freeSpins.rounds ? 'info' : 'muted'} hint={fsLive ? `In play: ${fsLive.remaining} left` : 'Completed rounds'} />
          <StatTile label="Spins played" value={String(stats.freeSpins.spins)} tone="info" hint={`${stats.freeSpins.retriggers} retriggers`} />
          <StatTile label="Won" value={`$${formatMoney(stats.freeSpins.won)}`} tone={stats.freeSpins.won > 0 ? 'success' : 'muted'} hint={`All wins ×${CONFIG.freeSpins.winMultiplier}`} />
          <StatTile label="Best round" value={`$${formatMoney(stats.freeSpins.bestRound)}`} tone={stats.freeSpins.bestRound > 0 ? 'gold' : 'muted'} hint="Biggest round total" />
        </StatsPanel>
      </section>

      <div className="flex justify-end">
        <GameButton variant="outline" size="sm" onClick={reset} disabled={empty && stats.freeSpins.rounds === 0}>
          Reset statistics
        </GameButton>
      </div>
    </div>
  );
}
