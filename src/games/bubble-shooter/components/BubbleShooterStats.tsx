import { StatTile, StatsPanel, formatMultiplier, useIsDemoSession } from '../../core';
import { useBubbleShooterStore } from '../store/bubbleShooterStore';
import { BUBBLE_RTP, DIFFICULTIES, formatBubble, mysteryAverage, popChance } from '../utils/bubbleShooter';

export function BubbleShooterStats() {
  const isDemo = useIsDemoSession();
  const busy = useBubbleShooterStore((s) => s.phase !== 'idle');
  const difficulty = useBubbleShooterStore((s) => s.difficulty);
  const bets = useBubbleShooterStore((s) => (isDemo ? s.demoHistory : s.history));
  const cfg = DIFFICULTIES[difficulty];
  const hits = bets.filter((b) => b.popped).length;
  const best = bets.reduce((m, b) => Math.max(m, b.multiplier), 0);

  return (
    <StatsPanel live={busy} columns={4}>
      <StatTile
        label="Chops"
        value={String(bets.length)}
        tone={bets.length > 0 ? 'info' : 'muted'}
        hint={bets.length > 0 ? `${Math.round((hits / bets.length) * 100)}% popped` : 'None yet'}
      />
      <StatTile label="Best" value={formatMultiplier(best)} tone={best > 0 ? 'success' : 'muted'} hint="Highest payout" />
      <StatTile
        label="Jackpot"
        value={formatBubble(cfg.jackpot)}
        tone="gold"
        hint={`${(popChance(cfg.jackpot) * 100).toFixed(2)}% per chop`}
      />
      <StatTile
        label="Mystery"
        value={`×${mysteryAverage(difficulty).toFixed(2)}`}
        tone="accent"
        hint={`Average reward · RTP ${Math.round(BUBBLE_RTP * 100)}%`}
      />
    </StatsPanel>
  );
}
