import type { VerifierContext } from './types';

export interface PumpStepFloat {
  step: number;
  roll: number;
  survivalChance: number;
  survived: boolean;
  isBurstStep: boolean;
  isUnreached: boolean;
  multiplier: number;
}

export interface PumpFairResult {
  game: 'pump';
  difficulty: string;
  maxSteps: number;
  burstStep: number | null;
  stepFloats: PumpStepFloat[];
}

const PUMP_RTP = 0.98;

const PUMP_LADDERS: Record<string, number[]> = {
  easy: [
    1.02, 1.07, 1.11, 1.17, 1.23, 1.30, 1.37, 1.46, 1.55, 1.66,
    1.78, 1.93, 2.10, 2.30, 2.55, 2.87, 3.28, 3.82, 4.58, 5.73,
    7.64, 11.46, 19.10, 24.50,
  ],
  medium: [
    1.11, 1.27, 1.46, 1.69, 1.98, 2.33, 2.78, 3.37, 4.14, 5.18,
    6.60, 8.60, 11.58, 16.21, 23.85, 37.48, 64.25, 125.75, 314.38, 2254.00,
  ],
  hard: [
    1.23, 1.55, 1.98, 2.56, 3.36, 4.48, 6.08, 8.41, 11.83, 17.03,
    25.17, 38.45, 61.16, 102.75, 185.00, 370.00, 888.00, 2960.00,
  ],
  expert: [
    1.63, 2.80, 4.95, 9.08, 17.34, 34.68, 74.32, 173.41, 442.20,
    1263.43, 4211.43, 16845.71, 84228.57, 505371.43, 3203384.80,
  ],
};

function getSurvivalChance(ladder: number[], step: number): number {
  if (step < 1 || step > ladder.length) return 0;
  if (step === 1) {
    const m1 = ladder[0]!;
    return Math.min(0.999, Math.max(0.001, PUMP_RTP / m1));
  }
  const prevM = ladder[step - 2]!;
  const nextM = ladder[step - 1]!;
  return Math.min(0.999, Math.max(0.001, prevM / nextM));
}

export function verifyPump({ random, params, seeds }: VerifierContext): PumpFairResult {
  const difficulty = String(
    (params as any)?.difficulty ||
    (seeds as any).options?.difficulty ||
    (seeds as any).difficulty ||
    'hard'
  ).toLowerCase();

  const ladder = PUMP_LADDERS[difficulty] || PUMP_LADDERS.hard!;
  const maxSteps = ladder.length;

  const rolls: number[] = [];
  const survivalChances: number[] = [];
  let burstStep: number | null = null;

  for (let step = 1; step <= maxSteps; step++) {
    const roll = random();
    const survivalProb = getSurvivalChance(ladder, step);
    rolls.push(roll);
    survivalChances.push(survivalProb);
    if (roll >= survivalProb && burstStep === null) {
      burstStep = step;
    }
  }

  const stepFloats: PumpStepFloat[] = [];
  for (let step = 1; step <= maxSteps; step++) {
    const roll = rolls[step - 1]!;
    const survivalProb = survivalChances[step - 1]!;
    const isBurst = burstStep === step;
    const isUnreached = burstStep !== null && step > burstStep;
    const survived = burstStep === null || step < burstStep;
    const stepMultiplier = ladder[step - 1] ?? 1.0;

    stepFloats.push({
      step,
      roll: Math.round(roll * 10000) / 10000,
      survivalChance: Math.round(survivalProb * 10000) / 100,
      survived,
      isBurstStep: isBurst,
      isUnreached,
      multiplier: stepMultiplier,
    });
  }

  return {
    game: 'pump',
    difficulty,
    maxSteps,
    burstStep,
    stepFloats,
  };
}
