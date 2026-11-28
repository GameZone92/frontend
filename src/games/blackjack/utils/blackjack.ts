import type { BlackjackCard, BlackjackOutcome, BlackjackSuit } from '../types';
import { uid } from '../../core/utils/format';

const SUITS: BlackjackSuit[] = ['spades', 'hearts', 'diamonds', 'clubs'];

/** A shuffled single deck. `random` is the round's seeded float source (see core/fair). */
export function freshDeck(random: () => number = Math.random): BlackjackCard[] {
  const deck: BlackjackCard[] = [];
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

export function isRedSuit(suit: BlackjackSuit): boolean {
  return suit === 'hearts' || suit === 'diamonds';
}

export function suitSymbol(suit: BlackjackSuit): string {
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

function cardValue(rank: number): number {
  if (rank === 14) return 11;
  if (rank >= 11) return 10;
  return rank;
}

export interface HandValue {
  total: number;
  soft: boolean;
}

export function handValue(cards: BlackjackCard[]): HandValue {
  let sum = 0;
  let aces = 0;
  for (const c of cards) {
    if (c.rank === 14) aces += 1;
    sum += cardValue(c.rank);
  }
  while (sum > 21 && aces > 0) {
    sum -= 10;
    aces -= 1;
  }
  return { total: sum, soft: aces > 0 };
}

export function isBlackjack(cards: BlackjackCard[]): boolean {
  return cards.length === 2 && handValue(cards).total === 21;
}

export const DEALER_STAND = 17;

export function settleHands(
  playerHand: BlackjackCard[],
  dealerHand: BlackjackCard[],
  stake: number,
  isDoubled: boolean,
): { outcome: BlackjackOutcome; payout: number } {
  const playerTotal = handValue(playerHand).total;
  const dealerTotal = handValue(dealerHand).total;
  const playerHasBlackjack = isBlackjack(playerHand) && !isDoubled;
  const dealerHasBlackjack = isBlackjack(dealerHand);

  if (playerHasBlackjack && dealerHasBlackjack) {
    return { outcome: 'push', payout: stake };
  }
  if (playerHasBlackjack) {
    return { outcome: 'player-blackjack', payout: stake * 2.5 };
  }
  if (dealerHasBlackjack) {
    return { outcome: 'dealer-win', payout: 0 };
  }

  if (playerTotal > 21) {
    return { outcome: 'player-bust', payout: 0 };
  }
  if (dealerTotal > 21) {
    return { outcome: 'dealer-bust', payout: stake * 2 };
  }
  if (playerTotal > dealerTotal) {
    return { outcome: 'player-win', payout: stake * 2 };
  }
  if (playerTotal < dealerTotal) {
    return { outcome: 'dealer-win', payout: 0 };
  }
  return { outcome: 'push', payout: stake };
}

export function outcomeLabel(o: BlackjackOutcome | string): string {
  const norm = String(o || '').toLowerCase();
  switch (norm) {
    case 'player-blackjack':
      return 'Blackjack!';
    case 'player-win':
    case 'win':
      return 'Player wins';
    case 'dealer-bust':
      return 'Dealer busts';
    case 'push':
    case 'draw':
      return 'Push';
    case 'dealer-win':
    case 'loss':
      return 'Dealer wins';
    case 'player-bust':
      return 'Player busts';
    default:
      return norm ? norm.charAt(0).toUpperCase() + norm.slice(1) : 'Finished';
  }
}

export function outcomeTone(
  o: BlackjackOutcome | string,
): 'win' | 'push' | 'loss' | 'mega' {
  const norm = String(o || '').toLowerCase();
  if (norm === 'player-blackjack') return 'mega';
  if (norm === 'player-win' || norm === 'dealer-bust' || norm === 'win') return 'win';
  if (norm === 'push' || norm === 'draw') return 'push';
  return 'loss';
}
