import { lazy } from 'react';

import {
  registerFairGame,
  snapshotForRow,
  type FairRoundSnapshot,
} from '../../core/fair';
import { DICE_THEME } from '../theme';
import type { DiceMode, DiceRound } from '../types';
import { generateRoll } from '../utils/dice';

/** What the dice frame needs to redraw a round. */
export interface DiceFairResult {
  roll: number;
  target: number;
  mode: DiceMode;
}

export const DICE_GAME_ID = 'dice';
export const DICE_GAME_NAME = 'Dice';

export const diceFair = registerFairGame<DiceFairResult>({
  id: DICE_GAME_ID,
  name: DICE_GAME_NAME,
  theme: DICE_THEME,
  Frame: lazy(() => import('./DiceFairFrame').then((m) => ({ default: m.DiceFairFrame }))),
  verify: (random, base) => ({
    roll: generateRoll(random),
    target: base?.target ?? 50,
    mode: base?.mode ?? 'under',
  }),
  fingerprint: (r) => r.roll.toFixed(2),
  describe: (r) => `roll ${r.mode} ${r.target.toFixed(2)}`,
});

export const diceResultOf = (r: Pick<DiceRound, 'roll' | 'target' | 'mode'>): DiceFairResult => ({
  roll: r.roll,
  target: r.target,
  mode: r.mode,
});

export function diceRoundSnapshot(r: DiceRound): FairRoundSnapshot<DiceFairResult> {
  const seeds =
    r.serverSeedHash && r.clientSeed
      ? {
          serverSeedHash: r.serverSeedHash,
          serverSeed: r.serverSeed ?? null,
          clientSeed: r.clientSeed,
          nonce: r.nonce ?? 0,
          source: 'server' as const,
        }
      : null;

  return snapshotForRow(r.id, () => ({
    id: r.id,
    gameId: DICE_GAME_ID,
    gameName: DICE_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.bet,
    multiplier: r.outcome === 'win' ? r.multiplier : 0,
    payout: r.payout,
    outcome: r.outcome,
    result: diceResultOf(r),
    seeds,
  }));
}
