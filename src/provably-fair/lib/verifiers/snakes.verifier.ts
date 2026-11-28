import type { VerifierContext } from './types';

export interface SnakesFairResult {
  game: 'snakes';
  snakePositions: number[];
}

export function verifySnakes({ random }: VerifierContext): SnakesFairResult {
  const positions = Array.from({ length: 5 }, () => Math.floor(random() * 20));
  return { game: 'snakes', snakePositions: positions };
}
