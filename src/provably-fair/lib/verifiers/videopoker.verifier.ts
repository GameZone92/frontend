import { shuffleWith } from '@/games/core/fair/engine';
import type { VerifierContext } from './types';

export interface VideopokerFairResult {
  game: 'videopoker';
  initialHand: string[];
}

export function verifyVideopoker({ random }: VerifierContext): VideopokerFairResult {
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
    game: 'videopoker',
    initialHand: shuffled.slice(0, 5),
  };
}
