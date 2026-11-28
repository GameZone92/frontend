import type { VerifierContext } from './types';

export const MINES_TILES = 25;

export interface MinesFairResult {
  game: 'mines';
  mines: number[];
}

export function verifyMines({ random, params }: VerifierContext): MinesFairResult {
  const count = Math.max(0, Math.min(MINES_TILES, params.mines));
  const free = Array.from({ length: MINES_TILES }, (_, i) => i);
  const mines: number[] = [];
  for (let i = 0; i < count; i++) {
    const idx = Math.floor(random() * free.length);
    mines.push(free.splice(idx, 1)[0]!);
  }
  return { game: 'mines', mines: mines.sort((a, b) => a - b) };
}
