import type { VerifierContext } from './types';

export interface CrashFairResult {
  game: 'crash';
  crashPoint: number;
}

export function verifyCrash({ random }: VerifierContext): CrashFairResult {
  const f = random();
  const houseEdge = 0.04;
  const raw = f < houseEdge ? 1.0 : (1 - houseEdge) / (1 - f);
  const crashPoint = Math.max(1, Math.floor(raw * 100) / 100);
  return { game: 'crash', crashPoint };
}
