import { lazy } from 'react';
import {
  registerFairGame,
  snapshotForRow,
  type FairRoundSnapshot,
  type FairSeedInfo,
} from '../../core/fair';
import { isDemoSession } from '../../core/platform';
import { PARITY_THEME } from '../theme';
import type { ParityBets, ParityColor, ParityRound, ParitySize } from '../types';
import { drawParityNumber, getParityColors, getParitySize } from '../utils/parity';

export interface ParityFairResult {
  winningNumber: number;
  winningColors: ParityColor[];
  size?: ParitySize;
  periodId: string;
  bets?: ParityBets;
}

export const PARITY_GAME_ID = 'parity';
export const PARITY_GAME_NAME = 'Parity';

export const parityFair = registerFairGame<ParityFairResult>({
  id: PARITY_GAME_ID,
  name: PARITY_GAME_NAME,
  theme: PARITY_THEME,
  Frame: lazy(() =>
    import('./ParityFairFrame').then((m) => ({ default: m.ParityFairFrame })),
  ),
  verify: (random, base) => {
    const num = base?.winningNumber != null ? base.winningNumber : drawParityNumber(random);
    return {
      winningNumber: num,
      winningColors: getParityColors(num),
      size: getParitySize(num),
      periodId: base?.periodId ?? '202611120001',
      bets: base?.bets,
    };
  },
  fingerprint: (r) => String(r.winningNumber),
  describe: (r) => `Period #${r.periodId} → ${r.winningNumber} (${r.winningColors.join('+')})`,
});

export const parityResultOf = (
  r: Pick<ParityRound, 'winningNumber' | 'winningColors' | 'periodId'> & {
    size?: ParitySize;
    bets?: ParityBets;
  },
): ParityFairResult => ({
  winningNumber: r.winningNumber,
  winningColors: r.winningColors,
  size: r.size,
  periodId: r.periodId,
  bets: r.bets,
});

export function parityRoundSnapshot(r: ParityRound): FairRoundSnapshot<ParityFairResult> {
  const isDemo = isDemoSession();
  const seeds: FairSeedInfo | null =
    r.serverSeedHash && r.clientSeed
      ? {
          clientSeed: r.clientSeed,
          serverSeedHash: r.serverSeedHash,
          serverSeed: r.serverSeed ?? null,
          nonce: r.nonce ?? 0,
          source: (isDemo ? 'local' : 'server') as 'local' | 'server',
        }
      : null;

  return snapshotForRow(r.id, () => ({
    id: r.id,
    gameId: PARITY_GAME_ID,
    gameName: PARITY_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.totalStake,
    multiplier: r.multiplier,
    payout: r.payout,
    outcome: r.payout > r.totalStake ? 'win' : r.payout > 0 ? 'push' : 'loss',
    complete: true,
    result: parityResultOf(r),
    seeds,
  }));
}

