import { shuffleWith } from '@/games/core/fair/engine';
import type { VerifierContext } from './types';

export interface BaccaratFairResult {
  game: 'baccarat';
  playerPoints: number;
  bankerPoints: number;
  leader: string;
  playerCards?: string[];
  bankerCards?: string[];
}

export function verifyBaccarat({ random }: VerifierContext): BaccaratFairResult {
  const SUITS = ['spades', 'hearts', 'diamonds', 'clubs'];
  const deck: { rank: number; suit: string }[] = [];
  for (const suit of SUITS) {
    for (let rank = 2; rank <= 14; rank++) {
      deck.push({ rank, suit });
    }
  }
  const shuffled = shuffleWith(deck, random);
  const cardPoints = (r: number) => (r === 14 ? 1 : r >= 10 ? 0 : r);
  const playerHand = [shuffled[0]!, shuffled[2]!];
  const bankerHand = [shuffled[1]!, shuffled[3]!];
  let cursor = 4;
  const handVal = (cards: { rank: number }[]) => cards.reduce((s, c) => s + cardPoints(c.rank), 0) % 10;
  let pVal = handVal(playerHand);
  let bVal = handVal(bankerHand);

  if (pVal < 8 && bVal < 8) {
    let p3: { rank: number; suit: string } | null = null;
    if (pVal <= 5) {
      p3 = shuffled[cursor++]!;
      playerHand.push(p3);
      pVal = handVal(playerHand);
    }
    const p3Pts = p3 ? cardPoints(p3.rank) : null;
    let bDraws = false;
    if (p3Pts === null) {
      bDraws = bVal <= 5;
    } else {
      switch (bVal) {
        case 0: case 1: case 2: bDraws = true; break;
        case 3: bDraws = p3Pts !== 8; break;
        case 4: bDraws = p3Pts >= 2 && p3Pts <= 7; break;
        case 5: bDraws = p3Pts >= 4 && p3Pts <= 7; break;
        case 6: bDraws = p3Pts === 6 || p3Pts === 7; break;
        default: bDraws = false;
      }
    }
    if (bDraws && cursor < shuffled.length) {
      bankerHand.push(shuffled[cursor++]!);
      bVal = handVal(bankerHand);
    }
  }

  const rankLabel = (r: number) =>
    r === 14 ? 'A' : r === 13 ? 'K' : r === 12 ? 'Q' : r === 11 ? 'J' : `${r}`;

  return {
    game: 'baccarat',
    playerPoints: pVal,
    bankerPoints: bVal,
    leader: pVal > bVal ? 'player' : bVal > pVal ? 'banker' : 'tie',
    playerCards: playerHand.map((c) => `${rankLabel(c.rank)} of ${c.suit}`),
    bankerCards: bankerHand.map((c) => `${rankLabel(c.rank)} of ${c.suit}`),
  };
}
