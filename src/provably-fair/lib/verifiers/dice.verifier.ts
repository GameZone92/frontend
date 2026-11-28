import type { VerifierContext } from './types';

export interface DiceFairResult {
  game: 'dice';
  roll: string;
}

export function verifyDice({ random }: VerifierContext): DiceFairResult {
  const roll = Math.floor(random() * 10000) / 100;
  return { game: 'dice', roll: roll.toFixed(2) };
}
