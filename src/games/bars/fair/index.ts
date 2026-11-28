import { lazy } from 'react';
import {
  registerFairGame,
  snapshotForRow,
  type FairRoundSnapshot,
} from '../../core/fair';
import { BARS_THEME } from '../theme';
import type { BarsDifficulty, BarsRound } from '../types';
import { evaluateBars, generateBarsBoard } from '../utils/bars';

export interface BarsFairResult {
  difficulty: BarsDifficulty;
  selectedIndices: number[];
  allMultipliers: number[];
  revealedMultipliers: number[];
  totalMultiplier: number;
  houseEdge?: number;
}

export const BARS_GAME_ID = 'bars';
export const BARS_GAME_NAME = 'Bars';

export const barsFair = registerFairGame<BarsFairResult>({
  id: BARS_GAME_ID,
  name: BARS_GAME_NAME,
  theme: BARS_THEME,
  Frame: lazy(() =>
    import('./BarsFairFrame').then((m) => ({ default: m.BarsFairFrame })),
  ),
  verify: (random, base) => {
    const difficulty: BarsDifficulty = base?.difficulty ?? 'medium';
    const selectedIndices: number[] = base?.selectedIndices ?? [0, 1, 2, 3, 4];
    const houseEdge: number = Number((base as any)?.houseEdge ?? 0.02);
    const allMultipliers = generateBarsBoard(
      random,
      difficulty,
      selectedIndices.length,
      houseEdge,
    );
    const evalResult = evaluateBars(allMultipliers, selectedIndices, 1, difficulty, houseEdge);

    return {
      difficulty,
      selectedIndices,
      allMultipliers,
      revealedMultipliers: evalResult.revealedMultipliers,
      totalMultiplier: evalResult.multiplier,
      houseEdge,
    };
  },
  fingerprint: (r) =>
    `${r.difficulty}:${r.selectedIndices.length}picks:${r.totalMultiplier.toFixed(2)}x`,
  describe: (r) =>
    `Bars (${r.difficulty.toUpperCase()}) · ${r.selectedIndices.length} Picks · Result ${r.totalMultiplier.toFixed(2)}x`,
});

export const barsResultOf = (r: BarsRound): BarsFairResult => ({
  difficulty: r.difficulty,
  selectedIndices: r.selectedIndices,
  allMultipliers: r.allMultipliers,
  revealedMultipliers: r.selectedIndices.map((i) => r.allMultipliers[i] ?? 0),
  totalMultiplier: r.multiplier,
  houseEdge: r.houseEdge ?? 0.02,
});

export function barsRoundSnapshot(
  r: BarsRound,
): FairRoundSnapshot<BarsFairResult> {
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
    gameId: BARS_GAME_ID,
    gameName: BARS_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.bet,
    multiplier: r.multiplier,
    payout: r.payout,
    outcome: r.outcome,
    result: barsResultOf(r),
    seeds,
  }));
}
