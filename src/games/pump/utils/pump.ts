import type { DifficultyConfig, PumpDifficulty, PumpStepInfo } from '../types';

export const PUMP_HOUSE_EDGE = 0.02; // 2% house edge (98% RTP)
export const PUMP_RTP = 1 - PUMP_HOUSE_EDGE; // 0.98

export const EASY_LADDER = [
  1.02, 1.07, 1.11, 1.17, 1.23, 1.30, 1.37, 1.46, 1.55, 1.66,
  1.78, 1.93, 2.10, 2.30, 2.55, 2.87, 3.28, 3.82, 4.58, 5.73,
  7.64, 11.46, 19.10, 24.50,
];

export const MEDIUM_LADDER = [
  1.11, 1.27, 1.46, 1.69, 1.98, 2.33, 2.78, 3.37, 4.14, 5.18,
  6.60, 8.60, 11.58, 16.21, 23.85, 37.48, 64.25, 125.75, 314.38, 2254.00,
];

export const HARD_LADDER = [
  1.23, 1.55, 1.98, 2.56, 3.36, 4.48, 6.08, 8.41, 11.83, 17.03,
  25.17, 38.45, 61.16, 102.75, 185.00, 370.00, 888.00, 2960.00,
];

export const EXPERT_LADDER = [
  1.63, 2.80, 4.95, 9.08, 17.34, 34.68, 74.32, 173.41, 442.20,
  1263.43, 4211.43, 16845.71, 84228.57, 505371.43, 3203384.80,
];

export const DIFFICULTY_CONFIGS: Record<PumpDifficulty, DifficultyConfig> = {
  easy: {
    id: 'easy',
    name: 'Easy',
    tag: '24 Pumps',
    color: '#10b981', // emerald green
    accentGradient: 'from-emerald-500/25 via-teal-500/15 to-emerald-500/15',
    maxPumps: EASY_LADDER.length,
    maxMultiplier: EASY_LADDER[EASY_LADDER.length - 1],
    description: '24 Pumps · Max 24.50x · Highest initial survival (96%)',
    ladder: EASY_LADDER,
  },
  medium: {
    id: 'medium',
    name: 'Medium',
    tag: '20 Pumps',
    color: '#eab308', // amber / yellow
    accentGradient: 'from-amber-500/25 via-yellow-500/15 to-amber-500/15',
    maxPumps: MEDIUM_LADDER.length,
    maxMultiplier: MEDIUM_LADDER[MEDIUM_LADDER.length - 1],
    description: '20 Pumps · Max 2,254x · Steady growth and balance',
    ladder: MEDIUM_LADDER,
  },
  hard: {
    id: 'hard',
    name: 'Hard',
    tag: '18 Pumps',
    color: '#e9113c', // Stake original Red
    accentGradient: 'from-red-500/25 via-rose-500/15 to-red-500/15',
    maxPumps: HARD_LADDER.length,
    maxMultiplier: HARD_LADDER[HARD_LADDER.length - 1],
    description: '18 Pumps · Max 2,960x · Aggressive exponential curve',
    ladder: HARD_LADDER,
  },
  expert: {
    id: 'expert',
    name: 'Expert',
    tag: '15 Pumps',
    color: '#a855f7', // royal purple
    accentGradient: 'from-purple-500/25 via-fuchsia-500/15 to-purple-500/15',
    maxPumps: EXPERT_LADDER.length,
    maxMultiplier: EXPERT_LADDER[EXPERT_LADDER.length - 1],
    description: '15 Pumps · Max 3,203,384x · Huge spikes & thrilling stakes',
    ladder: EXPERT_LADDER,
  },
};

export const round2 = (n: number) => Math.round(n * 100) / 100;

export function getLadder(difficulty: PumpDifficulty): number[] {
  return DIFFICULTY_CONFIGS[difficulty]?.ladder ?? EASY_LADDER;
}

export function getMaxPumps(difficulty: PumpDifficulty): number {
  return DIFFICULTY_CONFIGS[difficulty]?.maxPumps ?? 24;
}

export function getMultiplierAt(difficulty: PumpDifficulty, step: number): number {
  if (step <= 0) return 1.0;
  const ladder = getLadder(difficulty);
  const index = Math.min(step - 1, ladder.length - 1);
  return ladder[index] ?? 1.0;
}

export function getNextMultiplier(difficulty: PumpDifficulty, step: number): number {
  const ladder = getLadder(difficulty);
  const index = Math.min(step, ladder.length - 1);
  return ladder[index] ?? ladder[ladder.length - 1];
}

/**
 * Calculates the conditional survival chance of the NEXT pump (step + 1),
 * given that the balloon has safely reached `step`.
 *
 * For step 1: P(survive) = 0.98 / M_1
 * For step > 1: P(survive) = M_{step} / M_{step + 1}
 */
export function getStepSurvivalChance(difficulty: PumpDifficulty, nextStep: number): number {
  const ladder = getLadder(difficulty);
  if (nextStep < 1 || nextStep > ladder.length) return 0;

  if (nextStep === 1) {
    const m1 = ladder[0];
    return Math.min(0.999, Math.max(0.001, PUMP_RTP / m1));
  }

  const prevM = ladder[nextStep - 2];
  const nextM = ladder[nextStep - 1];
  return Math.min(0.999, Math.max(0.001, prevM / nextM));
}

/**
 * Returns full step info for a given step.
 */
export function getStepInfo(difficulty: PumpDifficulty, step: number): PumpStepInfo {
  const mult = getMultiplierAt(difficulty, step);
  const survivalProb = getStepSurvivalChance(difficulty, step);
  return {
    step,
    multiplier: mult,
    survivalProbability: round2(survivalProb * 100),
    burstProbability: round2((1 - survivalProb) * 100),
  };
}

/**
 * Calculate the balloon visual scale (0.75 idle up to 2.3 max)
 * based on current pump step out of total max steps.
 */
export function calculateBalloonScale(step: number, maxSteps: number): number {
  if (step <= 0) return 0.78;
  const progress = Math.min(1, step / Math.max(1, maxSteps));
  // Smooth non-linear curve so early pumps expand quickly and high pumps stretch intensely
  const curved = Math.pow(progress, 0.85);
  return 0.78 + curved * 1.52;
}

/**
 * Calculate tension level (0.0 to 1.0) indicating how taut/stretched
 * the latex rubber is.
 */
export function calculateBalloonTension(step: number, maxSteps: number): number {
  if (step <= 0) return 0;
  return Math.min(1, Math.pow(step / Math.max(1, maxSteps), 0.75));
}
