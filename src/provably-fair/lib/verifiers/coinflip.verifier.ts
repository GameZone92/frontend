import type { VerifierContext } from './types';

export interface CoinflipFairResult {
  game: 'coinflip';
  side: 'HEADS' | 'TAILS';
}

export function verifyCoinflip({ random }: VerifierContext): CoinflipFairResult {
  return {
    game: 'coinflip',
    side: random() < 0.5 ? 'HEADS' : 'TAILS',
  };
}
