import type { PlayingCardSuit } from '../../core/ui/PlayingCard';
import type {
  InOutBetKey,
  InOutCard,
  InOutColorBet,
  InOutRangeBet,
  InOutSide,
  InOutWinningDetails,
} from '../types';

export const SUITS: PlayingCardSuit[] = ['spades', 'hearts', 'diamonds', 'clubs'];
export const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'] as const;

export const IN_OUT_MULTIPLIERS: Record<InOutBetKey, number> = {
  in: 1.13,
  out: 1.43,
  'first-card': 10.00,
  'range-1-5': 3.50,
  'range-6-10': 4.50,
  'range-11-15': 6.00,
  'range-16-25': 5.00,
  'range-26+': 8.00,
  'color-red': 1.28,
  'color-black': 1.28,
};

export const BET_LABELS: Record<InOutBetKey, string> = {
  in: 'INSIDE',
  out: 'OUTSIDE',
  'first-card': '1st Card Match',
  'range-1-5': '1 - 5 Cards',
  'range-6-10': '6 - 10 Cards',
  'range-11-15': '11 - 15 Cards',
  'range-16-25': '16 - 25 Cards',
  'range-26+': '26+ Cards',
  'color-red': 'Red Joker ♥♦',
  'color-black': 'Black Joker ♠♣',
};

export function createDeck(): InOutCard[] {
  const deck: InOutCard[] = [];
  for (const suit of SUITS) {
    for (let i = 0; i < RANKS.length; i++) {
      const rank = RANKS[i];
      deck.push({
        id: `${rank}-${suit}-${Math.random().toString(36).substring(2, 7)}`,
        rank,
        suit,
        value: i + 1,
      });
    }
  }
  return deck;
}

export function shuffleDeck(deck: InOutCard[], random: () => number = Math.random): InOutCard[] {
  const arr = [...deck];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function getRangeCategory(count: number): InOutRangeBet {
  if (count <= 5) return '1-5';
  if (count <= 10) return '6-10';
  if (count <= 15) return '11-15';
  if (count <= 25) return '16-25';
  return '26+';
}

export interface DealtStep {
  card: InOutCard;
  side: InOutSide;
  index: number;
}

export interface InOutSimulatedRound {
  jokerCard: InOutCard;
  steps: DealtStep[];
  winningSide: InOutSide;
  matchingCard: InOutCard;
  totalCardsDealt: number;
  details: InOutWinningDetails;
}

export function simulateInOutRound(random: () => number = Math.random): InOutSimulatedRound {
  const deck = shuffleDeck(createDeck(), random);
  const jokerCard = deck.pop()!;

  const steps: DealtStep[] = [];
  let currentSide: InOutSide = 'in';
  let winningSide: InOutSide = 'in';
  let matchingCard: InOutCard = jokerCard;

  let index = 1;
  while (deck.length > 0) {
    const card = deck.pop()!;
    steps.push({
      card,
      side: currentSide,
      index,
    });

    if (card.rank === jokerCard.rank) {
      winningSide = currentSide;
      matchingCard = card;
      break;
    }

    currentSide = currentSide === 'in' ? 'out' : 'in';
    index++;
  }

  const totalCardsDealt = steps.length;
  const firstCardMatched = totalCardsDealt === 1;
  const jokerColor: InOutColorBet =
    jokerCard.suit === 'hearts' || jokerCard.suit === 'diamonds' ? 'red' : 'black';
  const rangeWon = getRangeCategory(totalCardsDealt);

  const details: InOutWinningDetails = {
    winningSide,
    matchingCard,
    totalCardsDealt,
    jokerCard,
    firstCardMatched,
    jokerColor,
    rangeWon,
  };

  return {
    jokerCard,
    steps,
    winningSide,
    matchingCard,
    totalCardsDealt,
    details,
  };
}

export function calculateRoundPayout(
  stakes: Partial<Record<InOutBetKey, number>>,
  details: InOutWinningDetails,
): { payout: number; profit: number; totalStake: number; wonBets: { key: InOutBetKey; amount: number; won: number }[] } {
  let totalStake = 0;
  let payout = 0;
  const wonBets: { key: InOutBetKey; amount: number; won: number }[] = [];

  const winningKeys = new Set<InOutBetKey>();
  winningKeys.add(details.winningSide);
  if (details.firstCardMatched) winningKeys.add('first-card');
  winningKeys.add(`range-${details.rangeWon}` as InOutBetKey);
  winningKeys.add(`color-${details.jokerColor}` as InOutBetKey);

  for (const [keyStr, amount] of Object.entries(stakes)) {
    const key = keyStr as InOutBetKey;
    if (amount && amount > 0) {
      totalStake += amount;
      if (winningKeys.has(key)) {
        const mult = IN_OUT_MULTIPLIERS[key] || 0;
        const winAmount = Math.round(amount * mult * 100) / 100;
        payout += winAmount;
        wonBets.push({ key, amount, won: winAmount });
      }
    }
  }

  payout = Math.round(payout * 100) / 100;
  const profit = Math.round((payout - totalStake) * 100) / 100;

  return { payout, profit, totalStake, wonBets };
}
