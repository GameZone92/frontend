import { lazy } from 'react';
import {
  registerFairGame,
  snapshotForRow,
  type FairRoundSnapshot,
} from '../../core/fair';
import { TAROT_THEME } from '../theme';
import type { TarotRoundResult } from '../types';

export const TAROT_GAME_ID = 'tarot';
export const TAROT_GAME_NAME = 'Tarot';

export interface TarotFairResult {
  finalMultiplier: number;
  leftCard: string;
  middleCard: string;
  rightCard: string;
  leftMultiplier?: number;
  middleMultiplier?: number;
  rightMultiplier?: number;
  leftIsBust?: boolean;
  rightIsBust?: boolean;
}

export const tarotFair = registerFairGame<TarotFairResult>({
  id: TAROT_GAME_ID,
  name: TAROT_GAME_NAME,
  theme: TAROT_THEME,
  Frame: lazy(() =>
    import('./TarotFairFrame').then((m) => ({ default: m.TarotFairFrame })),
  ),
  verify: (_random, base) => {
    const raw = (base as any)?.result ?? {};
    return {
      finalMultiplier: raw.finalMultiplier ?? 0,
      leftCard: raw.leftCard ?? 'Card',
      middleCard: raw.middleCard ?? 'Card',
      rightCard: raw.rightCard ?? 'Card',
      leftMultiplier: raw.leftMultiplier,
      middleMultiplier: raw.middleMultiplier,
      rightMultiplier: raw.rightMultiplier,
      leftIsBust: raw.leftIsBust,
      rightIsBust: raw.rightIsBust,
    };
  },
  fingerprint: (r) =>
    `Tarot:${r.middleCard}x${r.leftCard}x${r.rightCard}:${r.finalMultiplier.toFixed(2)}x`,
  describe: (r) =>
    `Tarot · ${r.middleCard} · ${r.finalMultiplier.toFixed(2)}x`,
});

export const tarotResultOf = (r: TarotRoundResult): TarotFairResult => ({
  finalMultiplier: r.finalMultiplier,
  leftCard: r.leftCard.name,
  middleCard: r.middleCard.name,
  rightCard: r.rightCard.name,
  leftMultiplier: r.leftCard.multiplier,
  middleMultiplier: r.middleCard.multiplier,
  rightMultiplier: r.rightCard.multiplier,
  leftIsBust: r.leftCard.isBust,
  rightIsBust: r.rightCard.isBust,
});

export function tarotRoundSnapshot(
  r: TarotRoundResult,
): FairRoundSnapshot<TarotFairResult> {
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
    gameId: TAROT_GAME_ID,
    gameName: TAROT_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.bet,
    multiplier: r.finalMultiplier,
    payout: r.payout,
    outcome: r.outcome,
    result: tarotResultOf(r),
    seeds,
  }));
}
