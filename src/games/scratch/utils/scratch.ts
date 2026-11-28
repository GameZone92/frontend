import type { ScratchCell, ScratchSymbol } from '../types';

interface Prize {
  symbol: ScratchSymbol;
  multiplier: number;
  winRate: number;
}

export const PRIZE_TABLE: Prize[] = [
  { symbol: 'cherry', multiplier: 1.92, winRate: 0.24 },
  { symbol: 'lemon', multiplier: 3, winRate: 0.06 },
  { symbol: 'bell', multiplier: 5, winRate: 0.04 },
  { symbol: 'star', multiplier: 10, winRate: 0.008 },
  { symbol: 'gem', multiplier: 25, winRate: 0.0008 },
  { symbol: 'crown', multiplier: 50, winRate: 0.00012 },
  { symbol: 'diamond', multiplier: 250, winRate: 0.00006 },
];

const TOTAL_WIN_RATE = PRIZE_TABLE.reduce((s, p) => s + p.winRate, 0);

const ALL_SYMBOLS: ScratchSymbol[] = PRIZE_TABLE.map((p) => p.symbol);

const GRID_SIZE = 9;
const WIN_MATCH_COUNT = 3;

type Random = () => number;

function shuffle<T>(arr: T[], random: Random): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function randomChoice<T>(arr: readonly T[], random: Random): T {
  return arr[Math.floor(random() * arr.length)];
}

export function multiplierFor(symbol: ScratchSymbol): number {
  const p = PRIZE_TABLE.find((p) => p.symbol === symbol);
  return p ? p.multiplier : 0;
}

/** A fresh card. `random` is the round's seeded float source (see core/fair). */
export function generateCard(random: Random = Math.random): ScratchCell[] {
  const roll = random();

  let cursor = 0;
  let winSymbol: ScratchSymbol | null = null;
  for (const p of PRIZE_TABLE) {
    cursor += p.winRate;
    if (roll < cursor) {
      winSymbol = p.symbol;
      break;
    }
  }

  if (winSymbol == null || roll >= TOTAL_WIN_RATE) {
    return buildLosingCard(random);
  }
  return buildWinningCard(winSymbol, random);
}

function buildWinningCard(winSymbol: ScratchSymbol, random: Random): ScratchCell[] {
  const symbols: ScratchSymbol[] = Array(GRID_SIZE).fill(winSymbol);
  const otherSymbols = ALL_SYMBOLS.filter((s) => s !== winSymbol);

  const slots = shuffle(Array.from({ length: GRID_SIZE }, (_, i) => i), random);
  const winSlots = new Set(slots.slice(0, WIN_MATCH_COUNT));

  const fillerCounts: Record<string, number> = {};
  for (let i = 0; i < GRID_SIZE; i++) {
    if (winSlots.has(i)) continue;
    const eligible = otherSymbols.filter((s) => (fillerCounts[s] ?? 0) < 2);
    const pick = randomChoice(eligible, random);
    fillerCounts[pick] = (fillerCounts[pick] ?? 0) + 1;
    symbols[i] = pick;
  }

  return symbols.map((symbol) => ({ symbol, revealed: false }));
}

function buildLosingCard(random: Random): ScratchCell[] {
  const symbols: ScratchSymbol[] = [];
  const counts: Record<string, number> = {};

  for (let i = 0; i < GRID_SIZE; i++) {
    const pool: ScratchSymbol[] = ['cherry', 'lemon', 'bell', 'star', 'gem'];
    if (i < 7) pool.push('crown');
    if (i < 5) pool.push('diamond');

    const eligible = pool.filter((s) => (counts[s] ?? 0) < 2);
    const pick = randomChoice(eligible, random);
    counts[pick] = (counts[pick] ?? 0) + 1;
    symbols.push(pick);
  }

  return shuffle(symbols, random).map((symbol) => ({ symbol, revealed: false }));
}

export function resolveCard(cells: ScratchCell[]): {
  winSymbol: ScratchSymbol | null;
  multiplier: number;
} {
  const counts: Record<string, number> = {};
  for (const c of cells) counts[c.symbol] = (counts[c.symbol] ?? 0) + 1;

  let best: { symbol: ScratchSymbol; multiplier: number } | null = null;
  for (const p of PRIZE_TABLE) {
    if ((counts[p.symbol] ?? 0) >= WIN_MATCH_COUNT) {
      if (!best || p.multiplier > best.multiplier) {
        best = { symbol: p.symbol, multiplier: p.multiplier };
      }
    }
  }

  if (!best) return { winSymbol: null, multiplier: 0 };
  return { winSymbol: best.symbol, multiplier: best.multiplier };
}

export function multiplierTone(m: number): 'low' | 'mid' | 'high' | 'mega' {
  if (m < 1) return 'low';
  if (m < 25) return 'high';
  return 'mega';
}

export const SYMBOL_LABEL: Record<ScratchSymbol, string> = {
  cherry: 'Cherry',
  lemon: 'Lemon',
  bell: 'Bell',
  star: 'Star',
  gem: 'Gem',
  crown: 'Crown',
  diamond: 'Diamond',
};

export const SYMBOL_TONE: Record<ScratchSymbol, string> = {
  cherry: 'text-(--g-danger)',
  lemon: 'text-(--g-gold)',
  bell: 'text-(--g-gold)',
  star: 'text-(--g-info)',
  gem: 'text-(--g-success)',
  crown: 'text-(--g-violet)',
  diamond: 'text-(--g-pink)',
};
