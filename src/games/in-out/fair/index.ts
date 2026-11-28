import { lazy } from 'react';
import { registerFairGame, snapshotForRow, type FairRoundSnapshot } from '../../core/fair';
import { IN_OUT_THEME } from '../theme';
import type { PlayingCardSuit } from '../../core/ui/PlayingCard';
import type {
  InOutBetKey,
  InOutCard,
  InOutColorBet,
  InOutHistoryEntry,
  InOutRangeBet,
  InOutSide,
  InOutWinningDetails,
} from '../types';
import { getRangeCategory, simulateInOutRound } from '../utils/inOut';

export interface InOutFairResult {
  jokerCard: InOutCard;
  matchingCard: InOutCard;
  winningSide: InOutSide;
  totalCardsDealt: number;
  firstCardMatched?: boolean;
  rangeWon?: InOutRangeBet;
  jokerColor?: InOutColorBet;
  wonBets?: { key: InOutBetKey; amount: number; won: number }[];
}

const charToSuit: Record<string, PlayingCardSuit> = {
  s: 'spades',
  h: 'hearts',
  d: 'diamonds',
  c: 'clubs',
};

const resolveSuit = (str: string, fallback: PlayingCardSuit): PlayingCardSuit => {
  const last = str.slice(-1).toLowerCase();
  return charToSuit[last] || fallback;
};

export const IN_OUT_GAME_ID = 'in-out';
export const IN_OUT_GAME_NAME = 'In-Out';

export const inOutFair = registerFairGame<InOutFairResult>({
  id: IN_OUT_GAME_ID,
  name: IN_OUT_GAME_NAME,
  theme: IN_OUT_THEME,
  Frame: lazy(() => import('./InOutFairFrame').then((m) => ({ default: m.InOutFairFrame }))),
  verify: (random) => {
    const sim = simulateInOutRound(random);
    return {
      jokerCard: sim.jokerCard,
      matchingCard: sim.matchingCard,
      winningSide: sim.winningSide,
      totalCardsDealt: sim.totalCardsDealt,
      firstCardMatched: sim.details.firstCardMatched,
      rangeWon: sim.details.rangeWon,
      jokerColor: sim.details.jokerColor,
    };
  },
  fingerprint: (r) => `${r.jokerCard.rank}${r.jokerCard.suit[0]}-${r.winningSide}-${r.totalCardsDealt}`,
  describe: (r) => `${r.winningSide.toUpperCase()} Won in ${r.totalCardsDealt} cards`,
});

export function inOutRoundSnapshot(
  r: InOutHistoryEntry | string,
  placedAt?: number,
  bet?: number,
  payout?: number,
  details?: InOutWinningDetails,
  seeds?: any,
  wonBets?: { key: InOutBetKey; amount: number; won: number }[],
): FairRoundSnapshot<InOutFairResult> {
  if (typeof r === 'object') {
    const s =
      r.serverSeedHash && r.clientSeed
        ? {
            serverSeedHash: r.serverSeedHash,
            serverSeed: r.serverSeed ?? null,
            clientSeed: r.clientSeed,
            nonce: r.nonce ?? 0,
            source: 'local' as const,
          }
        : null;

    const jokerSuit = resolveSuit(r.joker, 'spades');
    const matchSuit = resolveSuit(r.match, 'hearts');

    return snapshotForRow(r.id, () => ({
      id: r.id,
      gameId: IN_OUT_GAME_ID,
      gameName: IN_OUT_GAME_NAME,
      placedAt: r.timestamp,
      bet: r.betAmount,
      multiplier: r.multiplier,
      payout: r.payout,
      outcome: r.status === 'won' ? 'win' : 'loss',
      complete: true,
      result: {
        jokerCard: r.jokerCard ?? {
          id: 'j',
          rank: r.joker.slice(0, -1),
          suit: jokerSuit,
          value: 1,
        },
        matchingCard: r.matchingCard ?? {
          id: 'm',
          rank: r.match.slice(0, -1),
          suit: matchSuit,
          value: 1,
        },
        winningSide: r.winner,
        totalCardsDealt: r.cardsCount,
        firstCardMatched: r.firstCardMatched ?? r.cardsCount === 1,
        rangeWon: r.rangeWon ?? getRangeCategory(r.cardsCount),
        jokerColor:
          r.jokerColor ??
          (jokerSuit === 'hearts' || jokerSuit === 'diamonds' ? 'red' : 'black'),
        wonBets: r.wonBets,
      },
      seeds: s,
    }));
  }

  return snapshotForRow(r, () => ({
    id: r,
    gameId: IN_OUT_GAME_ID,
    gameName: IN_OUT_GAME_NAME,
    placedAt: placedAt ?? Date.now(),
    bet: bet ?? 0,
    multiplier: bet && bet > 0 ? Math.round(((payout ?? 0) / bet) * 100) / 100 : 0,
    payout: payout ?? 0,
    outcome: (payout ?? 0) > (bet ?? 0) ? 'win' : (payout ?? 0) === (bet ?? 0) ? 'push' : 'loss',
    complete: true,
    result: {
      jokerCard: details!.jokerCard,
      matchingCard: details!.matchingCard,
      winningSide: details!.winningSide,
      totalCardsDealt: details!.totalCardsDealt,
      firstCardMatched: details!.firstCardMatched,
      rangeWon: details!.rangeWon,
      jokerColor: details!.jokerColor,
      wonBets,
    },
    seeds,
  }));
}
