import type { HandRank, VideopokerCard, VideopokerSuit } from '../types';
import { uid } from '../../core/utils/format';

const SUITS: VideopokerSuit[] = ['spades', 'hearts', 'diamonds', 'clubs'];

export const HAND_SIZE = 5;

export const PAYOUT: Record<HandRank, number> = {
  'royal-flush': 800,
  'straight-flush': 50,
  'four-kind': 25,
  'full-house': 9,
  flush: 6,
  straight: 4,
  'three-kind': 3,
  'two-pair': 2,
  'jacks-or-better': 1,
  nothing: 0,
};

export const HAND_LABEL: Record<HandRank, string> = {
  'royal-flush': 'Royal Flush',
  'straight-flush': 'Straight Flush',
  'four-kind': 'Four of a Kind',
  'full-house': 'Full House',
  flush: 'Flush',
  straight: 'Straight',
  'three-kind': 'Three of a Kind',
  'two-pair': 'Two Pair',
  'jacks-or-better': 'Jacks or Better',
  nothing: 'No Pay',
};

export const HAND_SHORT_LABEL: Record<HandRank, string> = {
  'royal-flush': 'Royal',
  'straight-flush': 'Str Fl',
  'four-kind': '4 Kind',
  'full-house': 'Full',
  flush: 'Flush',
  straight: 'Straight',
  'three-kind': '3 Kind',
  'two-pair': '2 Pair',
  'jacks-or-better': 'Jacks+',
  nothing: 'No Pay',
};

export const HAND_ORDER: HandRank[] = [
  'royal-flush',
  'straight-flush',
  'four-kind',
  'full-house',
  'flush',
  'straight',
  'three-kind',
  'two-pair',
  'jacks-or-better',
];

function buildDeck(): VideopokerCard[] {
  const deck: VideopokerCard[] = [];
  for (const suit of SUITS) {
    for (let rank = 2; rank <= 14; rank += 1) {
      deck.push({ id: `${suit}-${rank}-${uid()}`, rank, suit });
    }
  }
  return deck;
}

function shuffle<T>(arr: T[], random: () => number): T[] {
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [arr[i], arr[j]] = [arr[j]!, arr[i]!];
  }
  return arr;
}

/** A shuffled single deck. `random` is the round's seeded float source (see core/fair). */
export function freshDeck(random: () => number = Math.random): VideopokerCard[] {
  return shuffle(buildDeck(), random);
}

export function isRedSuit(suit: VideopokerSuit): boolean {
  return suit === 'hearts' || suit === 'diamonds';
}

export function suitSymbol(suit: VideopokerSuit): string {
  switch (suit) {
    case 'spades':
      return '♠';
    case 'hearts':
      return '♥';
    case 'diamonds':
      return '♦';
    case 'clubs':
      return '♣';
  }
}

export function rankLabel(rank: number): string {
  if (rank === 11) return 'J';
  if (rank === 12) return 'Q';
  if (rank === 13) return 'K';
  if (rank === 14) return 'A';
  return String(rank);
}

export function evaluateHand(cards: VideopokerCard[]): HandRank {
  if (cards.length !== HAND_SIZE) return 'nothing';
  const ranks = cards.map((c) => c.rank).sort((a, b) => a - b);
  const suits = cards.map((c) => c.suit);

  const isFlush = suits.every((s) => s === suits[0]);

  const distinct = Array.from(new Set(ranks));
  let isStraight = false;
  if (distinct.length === HAND_SIZE) {
    if (ranks[4]! - ranks[0]! === 4) {
      isStraight = true;
    } else if (
      ranks[0] === 2 &&
      ranks[1] === 3 &&
      ranks[2] === 4 &&
      ranks[3] === 5 &&
      ranks[4] === 14
    ) {
      isStraight = true;
    }
  }

  const isRoyal = isFlush && isStraight && ranks[0] === 10 && ranks[4] === 14;

  if (isRoyal) return 'royal-flush';
  if (isFlush && isStraight) return 'straight-flush';

  const counts: Record<number, number> = {};
  for (const r of ranks) counts[r] = (counts[r] ?? 0) + 1;
  const groupCounts = Object.values(counts).sort((a, b) => b - a);
  const top = groupCounts[0] ?? 0;
  const second = groupCounts[1] ?? 0;

  if (top === 4) return 'four-kind';
  if (top === 3 && second === 2) return 'full-house';
  if (isFlush) return 'flush';
  if (isStraight) return 'straight';
  if (top === 3) return 'three-kind';
  if (top === 2 && second === 2) return 'two-pair';

  if (top === 2) {
    const pairRank = Number(
      Object.entries(counts).find(([, c]) => c === 2)?.[0] ?? 0,
    );
    if (pairRank >= 11) return 'jacks-or-better';
  }

  return 'nothing';
}

export function isPayingHand(rank: HandRank): boolean {
  return PAYOUT[rank] > 0;
}

export function outcomeFor(rank: HandRank): 'win' | 'push' | 'loss' {
  const mult = PAYOUT[rank];
  if (mult >= 2) return 'win';
  if (mult === 1) return 'push';
  return 'loss';
}

export function handTone(rank: HandRank): 'low' | 'mid' | 'high' | 'mega' {
  const m = PAYOUT[rank];
  if (m === 0) return 'low';
  if (m < 3) return 'mid';
  if (m < 25) return 'high';
  return 'mega';
}
