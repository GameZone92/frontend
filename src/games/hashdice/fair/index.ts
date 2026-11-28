import { lazy } from 'react';
import {
  registerFairGame,
  snapshotForRow,
  type FairRoundSnapshot,
} from '../../core/fair';
import { HASH_DICE_THEME } from '../theme';
import type { HashDiceMode, HashDiceRound } from '../types';
import { formatRoll5 } from '../utils/hashdice';

export interface HashDiceFairResult {
  roll: number;
  rollFormatted: string;
  target: number;
  mode: HashDiceMode;
  hash: string;
}

export { HashDiceFairResultView } from './HashDiceFairResult';

export const HASH_DICE_GAME_ID = 'hashdice';
export const HASH_DICE_GAME_NAME = 'Hash Dice';

export const hashDiceFair = registerFairGame<HashDiceFairResult>({
  id: HASH_DICE_GAME_ID,
  name: HASH_DICE_GAME_NAME,
  theme: HASH_DICE_THEME,
  Frame: lazy(() =>
    import('./HashDiceFairFrame').then((m) => ({ default: m.HashDiceFairFrame })),
  ),
  verify: (random, base) => {
    const f = random();
    const roll = Math.floor(f * 100000);
    return {
      roll,
      rollFormatted: formatRoll5(roll),
      target: base?.target ?? 50000,
      mode: base?.mode ?? 'under',
      hash: base?.hash ?? '',
    };
  },
  fingerprint: (r) => r.rollFormatted,
  describe: (r) => `roll ${r.mode} ${r.target.toLocaleString()}`,
});

export const hashDiceResultOf = (
  r: Pick<HashDiceRound, 'roll' | 'rollFormatted' | 'target' | 'mode' | 'hash'>,
): HashDiceFairResult => ({
  roll: r.roll,
  rollFormatted: r.rollFormatted,
  target: r.target,
  mode: r.mode,
  hash: r.hash,
});

export function hashDiceRoundSnapshot(
  r: HashDiceRound,
): FairRoundSnapshot<HashDiceFairResult> {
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
    gameId: HASH_DICE_GAME_ID,
    gameName: HASH_DICE_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.bet,
    multiplier: r.outcome === 'win' ? r.multiplier : 0,
    payout: r.payout,
    outcome: r.outcome,
    result: hashDiceResultOf(r),
    seeds,
  }));
}
