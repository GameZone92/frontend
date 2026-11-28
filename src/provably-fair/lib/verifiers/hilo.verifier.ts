import type { VerifierContext } from './types';

export interface HiloFairResult {
  game: 'hilo';
  card: {
    rank: string;
    suit: string;
    value: number;
  };
}

export function verifyHilo({ random }: VerifierContext): HiloFairResult {
  const SUITS = ['spades', 'hearts', 'diamonds', 'clubs'];
  const RANK_LABELS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
  const fRank = random();
  const fSuit = random();
  const rankValue = 2 + Math.min(12, Math.floor(fRank * 13));
  const suit = SUITS[Math.min(SUITS.length - 1, Math.floor(fSuit * SUITS.length))] ?? 'spades';
  const rank = RANK_LABELS[rankValue - 2] ?? String(rankValue);

  return {
    game: 'hilo',
    card: {
      rank,
      suit,
      value: rankValue,
    },
  };
}
