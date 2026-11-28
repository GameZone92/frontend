import { lazy } from 'react';
import { registerFairGame, snapshotForRow, type FairRoundSnapshot } from '../../core/fair';
import { DIAMONDS_THEME } from '../theme';
import type { DiamondColor, DiamondCombination, DiamondsRound } from '../types';
import { evaluateDiamonds, generateDiamonds, DIAMONDS_CONFIG } from '../utils/diamonds';

export interface DiamondsFairResult {
  diamonds: DiamondColor[];
  combination: DiamondCombination;
  combinationName: string;
  multiplier: number;
  houseEdge?: number;
}

export const DIAMONDS_GAME_ID = 'diamonds';
export const DIAMONDS_GAME_NAME = 'Diamonds';

export const diamondsFair = registerFairGame<DiamondsFairResult>({
  id: DIAMONDS_GAME_ID,
  name: DIAMONDS_GAME_NAME,
  theme: DIAMONDS_THEME,
  Frame: lazy(() =>
    import('./DiamondsFairFrame').then((m) => ({ default: m.DiamondsFairFrame })),
  ),
  verify: (random, base) => {
    const diamonds = generateDiamonds(random);
    const houseEdge = Number((base as any)?.houseEdge ?? (base as any)?.result?.houseEdge ?? DIAMONDS_CONFIG.getHouseEdge());
    const evalResult = evaluateDiamonds(diamonds, 1, houseEdge);
    return {
      diamonds,
      combination: evalResult.combination,
      combinationName: evalResult.combinationName,
      multiplier: evalResult.multiplier,
      houseEdge,
    };
  },
  fingerprint: (r) => `${r.combination}:${r.diamonds.join(',')}`,
  describe: (r) => `${r.combinationName} · ${r.multiplier.toFixed(2)}x`,
});

export const diamondsResultOf = (r: DiamondsRound): DiamondsFairResult => ({
  diamonds: r.diamonds,
  combination: r.combination,
  combinationName: r.combinationName,
  multiplier: r.multiplier,
  houseEdge: r.houseEdge,
});

export function diamondsRoundSnapshot(r: DiamondsRound): FairRoundSnapshot<DiamondsFairResult> {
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
    gameId: DIAMONDS_GAME_ID,
    gameName: DIAMONDS_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.bet,
    multiplier: r.multiplier,
    payout: r.payout,
    profit: r.profit,
    outcome: r.outcome,
    result: diamondsResultOf(r),
    seeds,
  }));
}
