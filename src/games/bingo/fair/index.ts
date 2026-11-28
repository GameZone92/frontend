import { lazy } from 'react';
import {
  registerFairGame,
  snapshotForRow,
  type FairRoundSnapshot,
} from '../../core/fair';
import { BINGO_THEME } from '../theme';
import type { BingoFairResult, BingoRound } from '../types';
import { drawBingoBalls } from '../utils/bingo';

export type { BingoFairResult };

export const BINGO_GAME_ID = 'bingo';
export const BINGO_GAME_NAME = 'Bingo';

export const bingoFair = registerFairGame<BingoFairResult>({
  id: BINGO_GAME_ID,
  name: BINGO_GAME_NAME,
  theme: BINGO_THEME,
  Frame: lazy(() =>
    import('./BingoFairFrame').then((m) => ({ default: m.BingoFairFrame })),
  ),
  verify: (random, base) => {
    const drawnNumbers = drawBingoBalls(random);
    return {
      drawnNumbers,
      cardCount: base?.cardCount ?? 1,
      totalLinesCount: base?.totalLinesCount ?? 0,
      cards: base?.cards,
    };
  },
  fingerprint: (r) => `Drawn [${r.drawnNumbers.slice(0, 5).join(', ')}...]`,
  describe: (r) => `${r.cardCount} cards · ${r.totalLinesCount} lines`,
});

export const bingoResultOf = (
  r: Pick<BingoRound, 'drawnNumbers' | 'cardCount' | 'totalLinesCount'> & { cards?: BingoRound['cards'] },
): BingoFairResult => ({
  drawnNumbers: r.drawnNumbers,
  cardCount: r.cardCount,
  totalLinesCount: r.totalLinesCount,
  cards: r.cards,
});

export function bingoRoundSnapshot(
  r: BingoRound,
): FairRoundSnapshot<BingoFairResult> {
  const serverSeedHash = r.serverSeedHash ?? r.fairSeeds?.serverSeedHash;
  const clientSeed = r.clientSeed ?? r.fairSeeds?.clientSeed;
  const serverSeed = r.serverSeed ?? r.fairSeeds?.serverSeed ?? null;
  const nonce = r.nonce ?? r.fairSeeds?.nonce ?? 0;

  const seeds =
    serverSeedHash && clientSeed
      ? {
          serverSeedHash,
          serverSeed,
          clientSeed,
          nonce,
          source: (serverSeed ? 'local' : 'server') as 'local' | 'server',
        }
      : null;

  return snapshotForRow(r.id, () => ({
    id: r.id,
    gameId: BINGO_GAME_ID,
    gameName: BINGO_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.totalBet,
    multiplier: r.outcome === 'win' ? r.multiplier : 0,
    payout: r.payout,
    outcome: r.outcome,
    result: bingoResultOf(r),
    seeds,
  }));
}
