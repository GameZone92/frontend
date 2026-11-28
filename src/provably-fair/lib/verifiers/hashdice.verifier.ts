import type { VerifierContext } from './types';

export interface HashdiceFairResult {
  game: 'hashdice';
  roll: number;
  rollFormatted: string;
}

export function verifyHashdice({ random }: VerifierContext): HashdiceFairResult {
  const f = random();
  const roll = Math.floor(f * 100000);
  const rollFormatted = roll.toString().padStart(5, '0');
  return { game: 'hashdice', roll, rollFormatted };
}
