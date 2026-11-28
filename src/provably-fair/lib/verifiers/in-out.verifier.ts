import type { VerifierContext } from './types';
import { simulateInOutRound } from '../../../games/in-out/utils/inOut';

export interface InOutFairResult {
  game: 'in-out';
  jokerCard: string;
  matchingCard: string;
  winningSide: 'in' | 'out';
  totalCardsDealt: number;
}

export function verifyInOut({ random }: VerifierContext): InOutFairResult {
  const sim = simulateInOutRound(random);
  return {
    game: 'in-out',
    jokerCard: `${sim.jokerCard.rank}${sim.jokerCard.suit[0]}`,
    matchingCard: `${sim.matchingCard.rank}${sim.matchingCard.suit[0]}`,
    winningSide: sim.winningSide,
    totalCardsDealt: sim.totalCardsDealt,
  };
}
