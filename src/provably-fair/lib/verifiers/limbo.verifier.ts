import type { VerifierContext } from './types';

export interface LimboFairResult {
  game: 'limbo';
  multiplier: string;
}

export function verifyLimbo({ random }: VerifierContext): LimboFairResult {
  const f = random();
  const houseEdge = 0.04;
  const raw = f < houseEdge ? 1.0 : (1 - houseEdge) / (1 - f);
  const multiplier = Math.min(Math.floor(raw * 100) / 100, 1000000);
  return { game: 'limbo', multiplier: multiplier.toFixed(2) };
}
