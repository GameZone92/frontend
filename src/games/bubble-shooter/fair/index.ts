import { lazy } from 'react';
import { registerFairGame, snapshotForRow, type FairRoundSnapshot } from '../../core/fair';
import { BUBBLE_SHOOTER_THEME } from '../theme';
import type { BubbleBet, BubbleDifficulty, BubbleKind, BubbleTier } from '../types';
import { drawRoll, formatBubble, resolveThrow } from '../utils/bubbleShooter';

/** What the fair frame needs to redraw a throw. */
export interface BubbleShooterFairResult {
  difficulty: BubbleDifficulty;
  kind: BubbleKind;
  /** Colour of the bubble (for the picture only). */
  tier: BubbleTier;
  /** The multiplier the bubble showed; null for a mystery. */
  offered: number | null;
  roll: number;
  popped: boolean;
  multiplier: number;
}

export const BUBBLE_SHOOTER_GAME_ID = 'bubble-shooter';
export const BUBBLE_SHOOTER_GAME_NAME = 'Bubble Shooter';

export const bubbleShooterFair = registerFairGame<BubbleShooterFairResult>({
  id: BUBBLE_SHOOTER_GAME_ID,
  name: BUBBLE_SHOOTER_GAME_NAME,
  theme: BUBBLE_SHOOTER_THEME,
  Frame: lazy(() =>
    import('./BubbleShooterFairFrame').then((m) => ({ default: m.BubbleShooterFairFrame })),
  ),
  // One float per throw; the bubble thrown at (its kind and multiplier) is the player's choice.
  verify: (random, base) => {
    const difficulty = base?.difficulty ?? 'low';
    const kind = base?.kind ?? 'plain';
    const offered = base ? base.offered : 2;
    const roll = drawRoll(random);
    return { difficulty, kind, tier: base?.tier ?? 'amber', offered, roll, ...resolveThrow(difficulty, kind, offered, roll) };
  },
  fingerprint: (r) => `${r.difficulty}|${r.kind}|${r.offered ?? '-'}|${r.popped ? 'pop' : 'miss'}|${r.multiplier}`,
  describe: (r) =>
    r.kind === 'mystery'
      ? `mystery bubble · reward ×${r.multiplier}`
      : `${r.kind === 'gift' ? 'jackpot' : 'bubble'} ${formatBubble(r.offered ?? 0)} · ${r.popped ? 'popped' : 'missed'}`,
});

export const bubbleShooterResultOf = (r: BubbleBet): BubbleShooterFairResult => ({
  difficulty: r.difficulty,
  kind: r.kind,
  tier: r.tier,
  offered: r.offered,
  roll: r.roll,
  popped: r.popped,
  multiplier: r.multiplier,
});

export function bubbleShooterRoundSnapshot(r: BubbleBet): FairRoundSnapshot<BubbleShooterFairResult> {
  return snapshotForRow(r.id, () => ({
    id: r.id,
    gameId: BUBBLE_SHOOTER_GAME_ID,
    gameName: BUBBLE_SHOOTER_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.bet,
    multiplier: r.multiplier,
    payout: r.payout,
    outcome: r.outcome,
    result: bubbleShooterResultOf(r),
  }));
}
