import { uid } from '../../core/utils/format';
import type {
  TeenPattiBetKey,
  TeenPattiBets,
  TeenPattiBonusRank,
  TeenPattiCard,
  TeenPattiHandRank,
  TeenPattiOutcome,
  TeenPattiSuit,
  TeenPattiWinner,
} from '../types';

const SUITS: TeenPattiSuit[] = ['spades', 'hearts', 'diamonds', 'clubs'];

export const BET_KEYS: TeenPattiBetKey[] = [
  'playerA',
  'playerB',
  'pairPlusA',
  'pairPlusB',
  'sixCardBonus',
];

export const EMPTY_BETS: TeenPattiBets = {
  playerA: 0,
  playerB: 0,
  pairPlusA: 0,
  pairPlusB: 0,
  sixCardBonus: 0,
};

/** Player A / Player B pay this on a win; a tie gives the stake back. */
export const SIDE_MULTIPLIER = 1.96;

/** Pair Plus: what a side's own three cards pay, whoever wins (97.6% RTP). */
export const PAIR_PLUS: Record<TeenPattiHandRank, number> = {
  'high-card': 0,
  pair: 2,
  color: 5,
  sequence: 6,
  'pure-sequence': 35,
  trail: 50,
};

/** 6 Cards Bonus: the best five-card poker hand out of all six cards (96.8% RTP). */
export const SIX_CARD_BONUS: Record<TeenPattiBonusRank, number> = {
  'high-card': 0,
  pair: 0,
  'two-pair': 0,
  'three-of-a-kind': 7,
  straight: 12,
  flush: 20,
  'full-house': 25,
  'four-of-a-kind': 100,
  'straight-flush': 200,
  'royal-flush': 1000,
};

export const BET_LABEL: Record<TeenPattiBetKey, string> = {
  playerA: 'Player A',
  playerB: 'Player B',
  pairPlusA: 'Pair Plus A',
  pairPlusB: 'Pair Plus B',
  sixCardBonus: '6 Cards Bonus',
};

export const HAND_LABEL: Record<TeenPattiHandRank, string> = {
  'high-card': 'High Card',
  pair: 'Pair',
  color: 'Color',
  sequence: 'Sequence',
  'pure-sequence': 'Pure Sequence',
  trail: 'Trail',
};

export const BONUS_LABEL: Record<TeenPattiBonusRank, string> = {
  'high-card': 'High Card',
  pair: 'Pair',
  'two-pair': 'Two Pair',
  'three-of-a-kind': 'Three of a Kind',
  straight: 'Straight',
  flush: 'Flush',
  'full-house': 'Full House',
  'four-of-a-kind': 'Four of a Kind',
  'straight-flush': 'Straight Flush',
  'royal-flush': 'Royal Flush',
};

/** A shuffled single deck. `random` is the round's seeded float source (see core/fair). */
export function freshDeck(random: () => number = Math.random): TeenPattiCard[] {
  const deck: TeenPattiCard[] = [];
  for (const suit of SUITS) {
    for (let rank = 2; rank <= 14; rank += 1) {
      deck.push({ id: `${suit}-${rank}-${uid()}`, rank, suit });
    }
  }
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j]!, deck[i]!];
  }
  return deck;
}

/** Deals alternately, A first: A gets cards 0, 2, 4 and B cards 1, 3, 5. */
export function dealHands(deck: TeenPattiCard[]): {
  handA: TeenPattiCard[];
  handB: TeenPattiCard[];
} {
  const six = deck.slice(0, 6);
  return {
    handA: six.filter((_, i) => i % 2 === 0),
    handB: six.filter((_, i) => i % 2 === 1),
  };
}

export function rankLabel(rank: number): string {
  if (rank === 11) return 'J';
  if (rank === 12) return 'Q';
  if (rank === 13) return 'K';
  if (rank === 14) return 'A';
  return String(rank);
}

const HAND_ORDER: TeenPattiHandRank[] = [
  'high-card',
  'pair',
  'color',
  'sequence',
  'pure-sequence',
  'trail',
];

/**
 * Where a three-card run ranks: A-K-Q is the top sequence and A-2-3 the next,
 * then K-Q-J down to 4-3-2. 0 when the ranks are not a run.
 */
function sequenceValue(desc: number[]): number {
  const [a, b, c] = desc as [number, number, number];
  if (a === 14 && b === 13 && c === 12) return 15;
  if (a === 14 && b === 3 && c === 2) return 14;
  return a - b === 1 && b - c === 1 ? a : 0;
}

/**
 * A three-card hand's rank and a score to compare it by: a higher score wins,
 * equal scores tie (suits never break a tie).
 */
export function evaluateHand(cards: TeenPattiCard[]): {
  rank: TeenPattiHandRank;
  score: number;
} {
  const desc = cards.map((c) => c.rank).sort((x, y) => y - x);
  const [a, b, c] = desc as [number, number, number];
  const flush = cards.every((card) => card.suit === cards[0]!.suit);
  const seq = sequenceValue(desc);

  let rank: TeenPattiHandRank;
  let tiebreak: number;
  if (a === b && b === c) {
    rank = 'trail';
    tiebreak = a;
  } else if (seq && flush) {
    rank = 'pure-sequence';
    tiebreak = seq;
  } else if (seq) {
    rank = 'sequence';
    tiebreak = seq;
  } else if (flush) {
    rank = 'color';
    tiebreak = a * 225 + b * 15 + c;
  } else if (a === b || b === c) {
    rank = 'pair';
    tiebreak = b * 15 + (a === b ? c : a);
  } else {
    rank = 'high-card';
    tiebreak = a * 225 + b * 15 + c;
  }
  return { rank, score: HAND_ORDER.indexOf(rank) * 1e6 + tiebreak };
}

/** Highest card of a five-in-a-row in `ranks` (ace also low), or 0. */
function straightHigh(ranks: Set<number>): number {
  for (let hi = 14; hi >= 5; hi -= 1) {
    let run = true;
    for (let r = hi; r > hi - 5; r -= 1) {
      if (!ranks.has(r === 1 ? 14 : r)) {
        run = false;
        break;
      }
    }
    if (run) return hi;
  }
  return 0;
}

/** The best five-card poker hand out of the six cards on the table. */
export function evaluateBonus(cards: TeenPattiCard[]): TeenPattiBonusRank {
  const byRank = new Map<number, number>();
  const bySuit = new Map<TeenPattiSuit, Set<number>>();
  for (const card of cards) {
    byRank.set(card.rank, (byRank.get(card.rank) ?? 0) + 1);
    const suited = bySuit.get(card.suit) ?? new Set<number>();
    suited.add(card.rank);
    bySuit.set(card.suit, suited);
  }

  const flushRanks = [...bySuit.values()].find((s) => s.size >= 5);
  if (flushRanks) {
    const high = straightHigh(flushRanks);
    if (high === 14) return 'royal-flush';
    if (high) return 'straight-flush';
  }

  const groups = [...byRank.values()].sort((x, y) => y - x);
  if (groups[0] === 4) return 'four-of-a-kind';
  if (groups[0] === 3 && (groups[1] ?? 0) >= 2) return 'full-house';
  if (flushRanks) return 'flush';
  if (straightHigh(new Set(byRank.keys()))) return 'straight';
  if (groups[0] === 3) return 'three-of-a-kind';
  if (groups[0] === 2 && groups[1] === 2) return 'two-pair';
  if (groups[0] === 2) return 'pair';
  return 'high-card';
}

export function outcomeOf(
  handA: TeenPattiCard[],
  handB: TeenPattiCard[],
): TeenPattiOutcome {
  const a = evaluateHand(handA);
  const b = evaluateHand(handB);
  const winner: TeenPattiWinner =
    a.score === b.score ? 'tie' : a.score > b.score ? 'a' : 'b';
  return {
    winner,
    rankA: a.rank,
    rankB: b.rank,
    bonus: evaluateBonus([...handA, ...handB]),
  };
}

/** What a zone returns per unit staked (stake included); 0 when it loses. */
export function zoneMultiplier(key: TeenPattiBetKey, o: TeenPattiOutcome): number {
  switch (key) {
    case 'playerA':
      return o.winner === 'a' ? SIDE_MULTIPLIER : o.winner === 'tie' ? 1 : 0;
    case 'playerB':
      return o.winner === 'b' ? SIDE_MULTIPLIER : o.winner === 'tie' ? 1 : 0;
    case 'pairPlusA':
      return PAIR_PLUS[o.rankA];
    case 'pairPlusB':
      return PAIR_PLUS[o.rankB];
    case 'sixCardBonus':
      return SIX_CARD_BONUS[o.bonus];
  }
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function settleBets(
  bets: TeenPattiBets,
  outcome: TeenPattiOutcome,
): {
  totalPayout: number;
  paying: { key: TeenPattiBetKey; stake: number; payout: number }[];
} {
  const paying: { key: TeenPattiBetKey; stake: number; payout: number }[] = [];
  let totalPayout = 0;
  for (const key of BET_KEYS) {
    const stake = bets[key];
    if (!stake) continue;
    const payout = round2(stake * zoneMultiplier(key, outcome));
    if (payout > 0) {
      paying.push({ key, stake, payout });
      totalPayout += payout;
    }
  }
  return { totalPayout: round2(totalPayout), paying };
}

export function winnerLabel(winner: TeenPattiWinner): string {
  return winner === 'tie' ? 'Tie' : winner === 'a' ? 'Player A' : 'Player B';
}
