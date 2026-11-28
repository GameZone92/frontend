import type { VerifierContext } from './types';

export const KENO_POOL = 40;
export const KENO_DRAWS = 10;

export interface KenoFairResult {
  game: 'keno';
  numbers: number[];
}

export function verifyKeno({ random }: VerifierContext): KenoFairResult {
  const all = Array.from({ length: KENO_POOL }, (_, i) => i + 1);
  for (let i = 0; i < KENO_DRAWS; i++) {
    const j = i + Math.floor(random() * (all.length - i));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { game: 'keno', numbers: all.slice(0, KENO_DRAWS).sort((a, b) => a - b) };
}
