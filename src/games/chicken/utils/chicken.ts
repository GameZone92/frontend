import type { ChickenDifficulty, ChickenLane } from '../types';

export interface DifficultyPreset {
  id: ChickenDifficulty;
  label: string;
  lanes: number;
  maxMultiplier: number;
  hint: string;
  riskLabel: string;
  multipliers: number[];
  winChances: number[]; // percentage chance of reaching this step
}

export const DIFFICULTY_PRESETS: DifficultyPreset[] = [
  {
    id: 'easy',
    label: 'Easy',
    lanes: 19,
    maxMultiplier: 19.6,
    hint: '19 lanes · max 19.60x',
    riskLabel: 'Low Risk',
    multipliers: [
      1.03, 1.09, 1.15, 1.23, 1.31, 1.4, 1.51, 1.63, 1.78, 1.96,
      2.18, 2.45, 2.8, 3.27, 3.92, 4.9, 6.53, 9.8, 19.6,
    ],
    winChances: [
      95.0, 90.0, 85.0, 80.0, 75.0, 70.0, 65.0, 60.0, 55.0, 50.0,
      45.0, 40.0, 35.0, 30.0, 25.0, 20.0, 15.0, 10.0, 5.0,
    ],
  },
  {
    id: 'medium',
    label: 'Medium',
    lanes: 17,
    maxMultiplier: 1117.2,
    hint: '17 lanes · max 1,117.20x',
    riskLabel: 'Moderate Risk',
    multipliers: [
      1.15, 1.37, 1.64, 2.0, 2.46, 3.07, 3.91, 5.08, 6.77, 9.31,
      13.3, 19.95, 31.92, 55.86, 111.72, 279.3, 1117.2,
    ],
    winChances: [
      85.0, 71.58, 59.65, 49.12, 39.91, 31.93, 25.09, 19.3, 14.47, 10.53,
      7.37, 4.91, 3.07, 1.75, 0.88, 0.35, 0.0877,
    ],
  },
  {
    id: 'hard',
    label: 'Hard',
    lanes: 15,
    maxMultiplier: 15193.92,
    hint: '15 lanes · max 15,193.92x',
    riskLabel: 'High Risk',
    multipliers: [
      1.31, 1.77, 2.46, 3.48, 5.06, 7.55, 11.6, 18.32, 29.8, 50.18,
      88.2, 162.8, 320.0, 710.0, 15193.92,
    ],
    winChances: [
      75.0, 56.0, 42.0, 31.5, 22.9, 16.33, 11.44, 7.73, 5.02, 3.14,
      0.81, 0.36, 0.14, 0.0387, 0.00645,
    ],
  },
  {
    id: 'expert',
    label: 'Expert',
    lanes: 12,
    maxMultiplier: 2000000.0,
    hint: '12 lanes · max 2,000,000x',
    riskLabel: 'Extreme Risk',
    multipliers: [
      1.63, 2.72, 4.77, 8.8, 17.6, 38.72, 96.8, 290.4, 1161.6, 6969.6,
      83635.2, 2000000.0,
    ],
    winChances: [
      60.0, 36.0, 20.57, 11.14, 5.57, 2.53, 1.01, 0.34, 0.084, 0.014,
      0.00117, 0.000049,
    ],
  },
];

export function getPreset(difficulty: ChickenDifficulty): DifficultyPreset {
  return DIFFICULTY_PRESETS.find((p) => p.id === difficulty) ?? DIFFICULTY_PRESETS[0];
}

export function multiplierForLane(difficulty: ChickenDifficulty, laneIndex: number): number {
  if (laneIndex < 0) return 1;
  const preset = getPreset(difficulty);
  if (laneIndex >= preset.multipliers.length) {
    return preset.multipliers[preset.multipliers.length - 1] ?? 1;
  }
  return preset.multipliers[laneIndex] ?? 1;
}

const CAR_COLORS: Array<'red' | 'yellow' | 'blue' | 'purple'> = [
  'red',
  'yellow',
  'blue',
  'purple',
];

/**
 * Generate the lane outcomes based on difficulty and a random function (PRNG).
 * Uses conditional survival probabilities strictly matching the backend provably fair math.
 */
export function generateRoadLanes(
  difficulty: ChickenDifficulty,
  random: () => number = Math.random,
): ChickenLane[] {
  const preset = getPreset(difficulty);
  const lanes: ChickenLane[] = [];

  for (let i = 0; i < preset.lanes; i++) {
    const prevProb = i === 0 ? 100 : preset.winChances[i - 1];
    const currProb = preset.winChances[i];
    // Conditional probability of passing step i given that step i-1 was passed
    const stepPassRate = Math.min(1.0, Math.max(0.000001, currProb / prevProb));

    const roll = random();
    const isSafe = roll < stepPassRate;
    const isHazard = !isSafe;

    const carColorRoll = random();
    const carColor = CAR_COLORS[Math.floor(carColorRoll * CAR_COLORS.length)] ?? 'red';

    lanes.push({
      index: i,
      multiplier: preset.multipliers[i],
      winChance: currProb,
      isHazard,
      carColor,
      revealed: false,
    });
  }

  return lanes;
}
