import { lazy } from 'react';

import { registerFairGame, snapshotForRow, type FairRoundSnapshot } from '../../core/fair';
import { COLOR_DICE_THEME } from '../theme';
import type { ColorDiceBets, ColorDiceOutcome, ColorDiceRound } from '../types';
import { COLORS, COLOR_LABEL, EMPTY_BETS, drawRound } from '../utils/colorDice';

/** What the color dice frame needs to redraw a round. */
export interface ColorDiceFairResult extends ColorDiceOutcome {
  bets: ColorDiceBets;
}

export const COLOR_DICE_GAME_ID = 'color-dice';
export const COLOR_DICE_GAME_NAME = 'Color Dice';

export const colorDiceFair = registerFairGame<ColorDiceFairResult>({
  id: COLOR_DICE_GAME_ID,
  name: COLOR_DICE_GAME_NAME,
  theme: COLOR_DICE_THEME,
  Frame: lazy(() => import('./ColorDiceFairFrame').then((m) => ({ default: m.ColorDiceFairFrame }))),
  // Draw the spark and the three dice from the seeds, in the store's order.
  verify: (random, base) => ({ ...drawRound(random), bets: base?.bets ?? EMPTY_BETS }),
  fingerprint: (r) =>
    [r.spark ? `${r.spark.color}x${r.spark.multiplier}` : 'no-spark', ...r.dice].join(','),
  describe: (r) =>
    COLORS.filter((c) => (r.bets[c] ?? 0) > 0)
      .map((c) => `${COLOR_LABEL[c]} $${r.bets[c]}`)
      .join(' · ') || 'no stake',
});

export const colorDiceResultOf = (r: ColorDiceRound): ColorDiceFairResult => ({
  dice: [...r.dice],
  spark: r.spark ? { ...r.spark } : null,
  bets: { ...r.bets },
});

export function colorDiceRoundSnapshot(r: ColorDiceRound): FairRoundSnapshot<ColorDiceFairResult> {
  const seeds =
    r.serverSeedHash && r.clientSeed
      ? {
          serverSeedHash: r.serverSeedHash,
          serverSeed: r.serverSeed ?? null,
          clientSeed: r.clientSeed,
          nonce: r.nonce ?? 0,
          source: r.seedSource ?? ('local' as const),
        }
      : null;

  return snapshotForRow(r.id, () => ({
    id: r.id,
    gameId: COLOR_DICE_GAME_ID,
    gameName: COLOR_DICE_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.totalStake,
    multiplier: r.totalStake > 0 ? Math.round((r.payout / r.totalStake) * 100) / 100 : 0,
    payout: r.payout,
    outcome: r.payout > r.totalStake ? 'win' : r.payout === r.totalStake ? 'push' : 'loss',
    result: colorDiceResultOf(r),
    seeds,
  }));
}
