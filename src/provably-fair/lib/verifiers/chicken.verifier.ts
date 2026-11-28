import type { VerifierContext } from './types';
import { getPreset } from '@/games/chicken/utils/chicken';
import type { ChickenDifficulty, ChickenLane } from '@/games/chicken/types';

export interface ChickenFairResult {
  game: 'chicken';
  difficulty: ChickenDifficulty;
  totalLanes: number;
  firstHazardIndex: number | null;
  lanes: ChickenLane[];
}

const CAR_COLORS: Array<'red' | 'yellow' | 'blue' | 'purple'> = [
  'red',
  'yellow',
  'blue',
  'purple',
];

export function verifyChicken({ random, params, seeds }: VerifierContext): ChickenFairResult {
  const difficulty: ChickenDifficulty = (
    (params as any)?.difficulty ||
    (seeds as any)?.options?.difficulty ||
    (seeds as any)?.difficulty ||
    'easy'
  ).toLowerCase() as ChickenDifficulty;

  const preset = getPreset(difficulty);
  const lanes: ChickenLane[] = [];
  let firstHazardIndex: number | null = null;
  let survivedSoFar = true;

  for (let i = 0; i < preset.lanes; i++) {
    const prevProb = i === 0 ? 100 : preset.winChances[i - 1] ?? 100;
    const currProb = preset.winChances[i] ?? 50;
    const stepPassRate = Math.min(0.99, Math.max(0.01, currProb / prevProb));

    const f1 = random();
    const isSafe = f1 < stepPassRate;
    const isHazard = !isSafe;

    if (isHazard && survivedSoFar) {
      firstHazardIndex = i;
      survivedSoFar = false;
    }

    const f2 = random();
    const colorIdx = Math.floor(f2 * CAR_COLORS.length);
    const carColor = CAR_COLORS[colorIdx] || 'red';

    lanes.push({
      index: i,
      multiplier: preset.multipliers[i] ?? 1.0,
      winChance: currProb,
      isHazard,
      carColor,
      revealed: false,
    });
  }

  return {
    game: 'chicken',
    difficulty,
    totalLanes: preset.lanes,
    firstHazardIndex,
    lanes,
  };
}
