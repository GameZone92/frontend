import type { VerifierContext } from './types';
import { evaluateDiamonds, generateDiamonds, DIAMONDS_CONFIG } from '@/games/diamonds/utils/diamonds';
import type { DiamondColor, DiamondCombination } from '@/games/diamonds/types';

export interface DiamondsFairResult {
  game: 'diamonds';
  diamonds: DiamondColor[];
  combination: DiamondCombination;
  combinationName: string;
  multiplier: number;
}

export function verifyDiamonds({ random }: VerifierContext): DiamondsFairResult {
  const diamonds = generateDiamonds(random);
  const evalResult = evaluateDiamonds(diamonds, 1, DIAMONDS_CONFIG.getHouseEdge());
  return {
    game: 'diamonds',
    diamonds,
    combination: evalResult.combination,
    combinationName: evalResult.combinationName,
    multiplier: evalResult.multiplier,
  };
}

