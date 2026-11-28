import type { VerifierContext } from './types';

export interface RpsFairResult {
  game: 'rps';
  opponentMove: string;
}

export function verifyRps({ random }: VerifierContext): RpsFairResult {
  const moves = ['rock', 'paper', 'scissors'];
  const opponentMove = moves[Math.floor(random() * 3)]!;
  return { game: 'rps', opponentMove };
}
