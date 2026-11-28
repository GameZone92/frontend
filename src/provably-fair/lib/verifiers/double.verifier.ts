import type { VerifierContext } from './types';

export interface DoubleFairResult {
  game: 'double';
  winningNumber: number;
  color: 'GREEN' | 'RED' | 'BLACK';
}

export function verifyDouble({ random }: VerifierContext): DoubleFairResult {
  const num = Math.min(14, Math.floor(random() * 15));
  const color = num === 0 ? 'GREEN' : num <= 7 ? 'RED' : 'BLACK';
  return {
    game: 'double',
    winningNumber: num,
    color,
  };
}
