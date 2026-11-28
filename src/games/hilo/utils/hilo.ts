import type { HiloCard, HiloPick, HiloSuit } from '../types';
import { uid } from '../../core/utils/format';

const HOUSE_EDGE = 0.04;
const RANKS = 13;

const SUITS: HiloSuit[] = ['spades', 'hearts', 'diamonds', 'clubs'];

const round2 = (n: number) => Math.round(n * 100) / 100;

export function isRedSuit(suit: HiloSuit): boolean {
  return suit === 'hearts' || suit === 'diamonds';
}

export function suitSymbol(suit: HiloSuit): string {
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

/** Next card of the infinite deck. `random` is the round's seeded float source (see core/fair). */
export function drawCard(random: () => number = Math.random): HiloCard {
  const rank = 2 + Math.min(RANKS - 1, Math.floor(random() * RANKS));
  const suit = SUITS[Math.min(SUITS.length - 1, Math.floor(random() * SUITS.length))] ?? 'spades';
  return { id: uid(), rank, suit };
}

export function higherChance(rank: number): number {
  return (15 - rank) / RANKS;
}

export function lowerChance(rank: number): number {
  return (rank - 1) / RANKS;
}

export function chanceFor(rank: number, pick: HiloPick): number {
  return pick === 'higher' ? higherChance(rank) : lowerChance(rank);
}

export function stepMultiplier(rank: number, pick: HiloPick): number {
  const c = chanceFor(rank, pick);
  if (c <= 0) return 0;
  return round2((1 - HOUSE_EDGE) / c);
}

export function isWinningPick(
  currentRank: number,
  nextRank: number,
  pick: HiloPick,
): boolean {
  return pick === 'higher' ? nextRank >= currentRank : nextRank <= currentRank;
}

export function pickEnabled(rank: number, pick: HiloPick): boolean {
  return stepMultiplier(rank, pick) >= 1;
}

export function multiplierTone(m: number): 'low' | 'mid' | 'high' | 'mega' {
  if (m < 1.5) return 'low';
  if (m < 2.5) return 'mid';
  if (m < 10) return 'high';
  return 'mega';
}
