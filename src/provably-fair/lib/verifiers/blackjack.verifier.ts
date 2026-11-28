import { shuffleWith } from '@/games/core/fair/engine';
import type { VerifierContext } from './types';

export interface BlackjackFairResult {
  game: 'blackjack';
  playerInitial: string[];
  dealerInitial: string[];
}

export function verifyBlackjack({ random }: VerifierContext): BlackjackFairResult {
  const SUITS = ['spades', 'hearts', 'diamonds', 'clubs'];
  const deck: string[] = [];
  for (const s of SUITS) {
    for (let r = 2; r <= 14; r++) {
      const lbl = r === 14 ? 'A' : r === 13 ? 'K' : r === 12 ? 'Q' : r === 11 ? 'J' : `${r}`;
      deck.push(`${lbl} of ${s}`);
    }
  }
  const shuffled = shuffleWith(deck, random);
  return {
    game: 'blackjack',
    playerInitial: [shuffled[0]!, shuffled[2]!],
    dealerInitial: [shuffled[1]!, shuffled[3]!],
  };
}
