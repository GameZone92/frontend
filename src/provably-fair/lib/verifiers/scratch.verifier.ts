import type { VerifierContext } from './types';

export interface ScratchFairResult {
  game: 'scratch';
  roll: number;
}

export function verifyScratch({ random }: VerifierContext): ScratchFairResult {
  return {
    game: 'scratch',
    roll: Number(random().toFixed(6)),
  };
}
