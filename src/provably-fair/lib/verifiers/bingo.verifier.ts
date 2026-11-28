import type { VerifierContext } from './types';

export interface BingoFairResult {
  game: 'bingo';
  drawnNumbers: number[];
}

export function verifyBingo({ random }: VerifierContext): BingoFairResult {
  const pool = Array.from({ length: 50 }, (_, i) => i + 1);
  const drawn: number[] = [];
  for (let i = 0; i < 20; i++) {
    const idx = Math.floor(random() * pool.length);
    drawn.push(pool.splice(idx, 1)[0]!);
  }
  return { game: 'bingo', drawnNumbers: drawn };
}
