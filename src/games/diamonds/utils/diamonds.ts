import type { DiamondColor, DiamondCombination, DiamondsResult } from '../types';

export const DIAMOND_COLORS: DiamondColor[] = [
  'green',
  'purple',
  'yellow',
  'red',
  'cyan',
  'pink',
  'blue',
];

export type GemShape =
  | 'pear'
  | 'hexagon'
  | 'octagon'
  | 'heart'
  | 'rhombus'
  | 'trillion'
  | 'emerald';

export interface ColorConfig {
  id: DiamondColor;
  name: string;
  shape: GemShape;
  hex: string;
  lightHex: string;
  darkHex: string;
  glow: string;
  borderClass: string;
  bgGlow: string;
}

export const COLOR_CONFIG: Record<DiamondColor, ColorConfig> = {
  yellow: {
    id: 'yellow',
    name: 'Yellow',
    shape: 'pear',
    hex: '#eab308',
    lightHex: '#fef08a',
    darkHex: '#a16207',
    glow: 'rgba(234, 179, 8, 0.7)',
    borderClass: 'border-yellow-400',
    bgGlow: 'bg-yellow-400/20',
  },
  pink: {
    id: 'pink',
    name: 'Pink',
    shape: 'hexagon',
    hex: '#ec4899',
    lightHex: '#fbcfe8',
    darkHex: '#be185d',
    glow: 'rgba(236, 72, 153, 0.7)',
    borderClass: 'border-pink-500',
    bgGlow: 'bg-pink-500/20',
  },
  green: {
    id: 'green',
    name: 'Green',
    shape: 'octagon',
    hex: '#10b981',
    lightHex: '#6ee7b7',
    darkHex: '#047857',
    glow: 'rgba(16, 185, 129, 0.7)',
    borderClass: 'border-emerald-500',
    bgGlow: 'bg-emerald-500/20',
  },
  red: {
    id: 'red',
    name: 'Red',
    shape: 'heart',
    hex: '#ef4444',
    lightHex: '#fca5a5',
    darkHex: '#b91c1c',
    glow: 'rgba(239, 68, 68, 0.7)',
    borderClass: 'border-red-500',
    bgGlow: 'bg-red-500/20',
  },
  cyan: {
    id: 'cyan',
    name: 'Cyan',
    shape: 'rhombus',
    hex: '#06b6d4',
    lightHex: '#7dd3fc',
    darkHex: '#0e7490',
    glow: 'rgba(6, 182, 212, 0.7)',
    borderClass: 'border-cyan-400',
    bgGlow: 'bg-cyan-400/20',
  },
  purple: {
    id: 'purple',
    name: 'Purple',
    shape: 'trillion',
    hex: '#a855f7',
    lightHex: '#d8b4fe',
    darkHex: '#7e22ce',
    glow: 'rgba(168, 85, 247, 0.7)',
    borderClass: 'border-purple-500',
    bgGlow: 'bg-purple-500/20',
  },
  blue: {
    id: 'blue',
    name: 'Blue',
    shape: 'emerald',
    hex: '#3b82f6',
    lightHex: '#93c5fd',
    darkHex: '#1d4ed8',
    glow: 'rgba(59, 130, 246, 0.7)',
    borderClass: 'border-blue-500',
    bgGlow: 'bg-blue-500/20',
  },
};

export const BASE_RTP = 0.98;
export const BASE_HOUSE_EDGE = 0.02;

export const DIAMONDS_CONSTANTS = {
  MIN_BET: 0.1,
  MAX_BET: 10000,
  BASE_RTP,
  BASE_HOUSE_EDGE,
  HOUSE_EDGE: BASE_HOUSE_EDGE,
  RTP: BASE_RTP,
};

export const DIAMONDS_CONFIG = {
  getHouseEdge(): number {
    return DIAMONDS_CONSTANTS.HOUSE_EDGE;
  },

  setHouseEdge(edge: number): void {
    if (Number.isFinite(edge) && edge >= 0 && edge <= 0.2) {
      DIAMONDS_CONSTANTS.HOUSE_EDGE = Math.round(edge * 10000) / 10000;
      DIAMONDS_CONSTANTS.RTP = Math.round((1 - edge) * 10000) / 10000;
    }
  },

  getRtp(): number {
    return DIAMONDS_CONSTANTS.RTP;
  },

  setRtp(rtp: number): void {
    if (Number.isFinite(rtp) && rtp >= 0.8 && rtp <= 1.0) {
      DIAMONDS_CONSTANTS.RTP = Math.round(rtp * 10000) / 10000;
      DIAMONDS_CONSTANTS.HOUSE_EDGE = Math.round((1 - rtp) * 10000) / 10000;
    }
  },
};

export interface PaytableItem {
  combination: DiamondCombination;
  name: string;
  multiplier: number;
  probPercent: number;
}

export const BASE_PAYTABLE: PaytableItem[] = [
  { combination: 'five_of_a_kind', name: '5 of a Kind', multiplier: 50.0, probPercent: 0.04 },
  { combination: 'four_of_a_kind', name: '4 of a Kind', multiplier: 5.0, probPercent: 1.25 },
  { combination: 'full_house', name: 'Full House', multiplier: 4.0, probPercent: 2.5 },
  { combination: 'three_of_a_kind', name: '3 of a Kind', multiplier: 3.0, probPercent: 12.49 },
  { combination: 'two_pair', name: '2 Pairs', multiplier: 2.0, probPercent: 18.74 },
  { combination: 'one_pair', name: '1 Pair', multiplier: 0.1, probPercent: 49.98 },
  { combination: 'no_match', name: 'No Match', multiplier: 0.0, probPercent: 14.99 },
];

export function getDiamondsPaytable(houseEdge: number = DIAMONDS_CONFIG.getHouseEdge()): PaytableItem[] {
  const scale = (1 - houseEdge) / BASE_RTP;
  return BASE_PAYTABLE.map((item) => ({
    ...item,
    multiplier: item.multiplier > 0
      ? (Math.abs(scale - 1) < 0.0001 ? item.multiplier : Math.round(item.multiplier * scale * 100) / 100)
      : 0,
  }));
}

export const PAYTABLE: PaytableItem[] = BASE_PAYTABLE;

export const MAX_MULTIPLIER = 50.0;

export function evaluateDiamonds(
  diamonds: DiamondColor[],
  bet: number,
  houseEdge: number = DIAMONDS_CONFIG.getHouseEdge()
): DiamondsResult {
  const counts = new Map<DiamondColor, number[]>();

  diamonds.forEach((color, idx) => {
    const list = counts.get(color) ?? [];
    list.push(idx);
    counts.set(color, list);
  });

  // Sort groups by size descending
  const groups = Array.from(counts.entries()).sort(
    (a, b) => b[1].length - a[1].length,
  );

  const topCount = groups[0]?.[1].length ?? 0;
  const secondCount = groups[1]?.[1].length ?? 0;

  let combination: DiamondCombination = 'no_match';
  let combinationName = 'No Match';
  let baseMultiplier = 0.0;
  let matchedIndices: number[] = [];

  if (topCount === 5) {
    combination = 'five_of_a_kind';
    combinationName = '5 of a Kind';
    baseMultiplier = 50.0;
    matchedIndices = groups[0]![1];
  } else if (topCount === 4) {
    combination = 'four_of_a_kind';
    combinationName = '4 of a Kind';
    baseMultiplier = 5.0;
    matchedIndices = groups[0]![1];
  } else if (topCount === 3 && secondCount === 2) {
    combination = 'full_house';
    combinationName = 'Full House';
    baseMultiplier = 4.0;
    matchedIndices = [...groups[0]![1], ...groups[1]![1]];
  } else if (topCount === 3) {
    combination = 'three_of_a_kind';
    combinationName = '3 of a Kind';
    baseMultiplier = 3.0;
    matchedIndices = groups[0]![1];
  } else if (topCount === 2 && secondCount === 2) {
    combination = 'two_pair';
    combinationName = '2 Pairs';
    baseMultiplier = 2.0;
    matchedIndices = [...groups[0]![1], ...groups[1]![1]];
  } else if (topCount === 2) {
    combination = 'one_pair';
    combinationName = '1 Pair';
    baseMultiplier = 0.1;
    matchedIndices = groups[0]![1];
  } else {
    combination = 'no_match';
    combinationName = 'No Match';
    baseMultiplier = 0.0;
    matchedIndices = [];
  }

  // Dynamic RTP scaling
  const scale = (1 - houseEdge) / BASE_RTP;
  const multiplier = baseMultiplier > 0
    ? (Math.abs(scale - 1) < 0.0001 ? baseMultiplier : round2(baseMultiplier * scale))
    : 0.0;

  const payout = round2(bet * multiplier);
  const outcome: 'win' | 'loss' = multiplier >= 2.0 ? 'win' : 'loss';

  return {
    outcome,
    amount: payout,
    multiplier,
    payout,
    diamonds,
    combination,
    combinationName,
    matchedIndices,
  };
}

export function generateDiamonds(random: () => number): DiamondColor[] {
  const result: DiamondColor[] = [];
  for (let i = 0; i < 5; i++) {
    const idx = Math.floor(random() * DIAMOND_COLORS.length);
    result.push(DIAMOND_COLORS[Math.min(DIAMOND_COLORS.length - 1, Math.max(0, idx))]!);
  }
  return result;
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
