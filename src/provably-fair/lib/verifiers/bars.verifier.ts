import type { VerifierContext } from './types';
import {
  evaluateBars,
  generateBarsBoard,
} from '../../../games/bars/utils/bars';
import type { BarsDifficulty } from '../../../games/bars/types';

export interface BarsFairResult {
  game: 'bars';
  difficulty: BarsDifficulty;
  selectedIndices: number[];
  allMultipliers: number[];
  revealedMultipliers: number[];
  multiplier: number;
}

export function verifyBars({ random, seeds, params }: VerifierContext): BarsFairResult {
  const difficulty: BarsDifficulty =
    seeds?.options?.difficulty || params?.difficulty || 'medium';
  const rawIndices = seeds?.options?.selectedIndices ?? params?.selectedIndices;
  const selectedIndices: number[] = Array.isArray(rawIndices) ? rawIndices : [];
  const pickCount = selectedIndices.length > 0 ? selectedIndices.length : 5;
  const houseEdge = Number(seeds?.options?.houseEdge ?? params?.houseEdge ?? 0.02);

  const allMultipliers = generateBarsBoard(
    random,
    difficulty,
    pickCount,
    houseEdge
  );
  const evalResult = evaluateBars(allMultipliers, selectedIndices, 1, difficulty, houseEdge);

  return {
    game: 'bars',
    difficulty,
    selectedIndices,
    allMultipliers,
    revealedMultipliers: evalResult.revealedMultipliers,
    multiplier: evalResult.multiplier,
  };
}
