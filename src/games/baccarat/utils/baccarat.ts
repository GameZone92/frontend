import { uid } from '../../core/utils/format';
import type {
  BaccaratBetKey,
  BaccaratCard,
  BaccaratOutcome,
  BaccaratSuit,
} from '../types';

const SUITS: BaccaratSuit[] = ['spades', 'hearts', 'diamonds', 'clubs'];

export const MULTIPLIER: Record<BaccaratBetKey, number> = {
  player: 2,
  banker: 1.95,
  tie: 9,
};

/** A shuffled single deck. `random` is the round's seeded float source (see core/fair). */
export function freshDeck(random: () => number = Math.random): BaccaratCard[] {
  const deck: BaccaratCard[] = [];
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

export function isRedSuit(suit: BaccaratSuit): boolean {
  return suit === 'hearts' || suit === 'diamonds';
}

export function suitSymbol(suit: BaccaratSuit): string {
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

export function cardPoints(rank: number): number {
  if (rank === 14) return 1;
  if (rank >= 10) return 0;
  return rank;
}

export function handValue(cards: BaccaratCard[]): number {
  let sum = 0;
  for (const c of cards) sum += cardPoints(c.rank);
  return sum % 10;
}

export function playRound(deck: BaccaratCard[]): {
  playerHand: BaccaratCard[];
  bankerHand: BaccaratCard[];
  outcome: BaccaratOutcome;
} {
  const playerHand: BaccaratCard[] = [deck[0]!, deck[2]!];
  const bankerHand: BaccaratCard[] = [deck[1]!, deck[3]!];
  let cursor = 4;

  const initialPlayer = handValue(playerHand);
  const initialBanker = handValue(bankerHand);

  const naturalRound = initialPlayer >= 8 || initialBanker >= 8;

  if (!naturalRound) {
    let playerDrewThird = false;
    let playerThirdPoints = 0;
    if (initialPlayer <= 5) {
      const card = deck[cursor]!;
      cursor += 1;
      playerHand.push(card);
      playerDrewThird = true;
      playerThirdPoints = cardPoints(card.rank);
    }

    const bankerCurrent = handValue(bankerHand);
    let bankerDraws = false;

    if (!playerDrewThird) {
      bankerDraws = bankerCurrent <= 5;
    } else {
      switch (bankerCurrent) {
        case 0:
        case 1:
        case 2:
          bankerDraws = true;
          break;
        case 3:
          bankerDraws = playerThirdPoints !== 8;
          break;
        case 4:
          bankerDraws = playerThirdPoints >= 2 && playerThirdPoints <= 7;
          break;
        case 5:
          bankerDraws = playerThirdPoints >= 4 && playerThirdPoints <= 7;
          break;
        case 6:
          bankerDraws = playerThirdPoints === 6 || playerThirdPoints === 7;
          break;
        default:
          bankerDraws = false;
      }
    }

    if (bankerDraws) {
      bankerHand.push(deck[cursor]!);
      cursor += 1;
    }
  }

  const playerTotal = handValue(playerHand);
  const bankerTotal = handValue(bankerHand);
  const outcome: BaccaratOutcome =
    playerTotal === bankerTotal
      ? 'tie'
      : playerTotal > bankerTotal
        ? 'player'
        : 'banker';

  return { playerHand, bankerHand, outcome };
}

export function settleBets(
  bets: Record<BaccaratBetKey, number>,
  outcome: BaccaratOutcome,
): {
  totalPayout: number;
  winners: { key: BaccaratBetKey; stake: number; payout: number }[];
} {
  let totalPayout = 0;
  const winners: { key: BaccaratBetKey; stake: number; payout: number }[] = [];

  const keys: BaccaratBetKey[] = ['player', 'banker', 'tie'];
  for (const key of keys) {
    const stake = bets[key] ?? 0;
    if (stake <= 0) continue;
    if (outcome === 'tie') {
      if (key === 'tie') {
        const payout = stake * MULTIPLIER.tie;
        totalPayout += payout;
        winners.push({ key, stake, payout });
      } else {
        totalPayout += stake;
      }
    } else if (key === outcome) {
      const payout = stake * MULTIPLIER[key];
      totalPayout += payout;
      winners.push({ key, stake, payout });
    }
  }

  return {
    totalPayout: Math.round(totalPayout * 100) / 100,
    winners,
  };
}

export function outcomeLabel(o: BaccaratOutcome): string {
  if (o === 'player') return 'Player wins';
  if (o === 'banker') return 'Banker wins';
  return 'Tie';
}

export function outcomeTone(o: BaccaratOutcome): 'player' | 'banker' | 'tie' {
  return o;
}
