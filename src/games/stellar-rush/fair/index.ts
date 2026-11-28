import { lazy } from 'react';
import { registerFairGame, snapshotForRow, type FairRoundSnapshot } from '../../core/fair';
import { STELLAR_RUSH_THEME } from '../theme';
import type { StellarRushDifficulty, StellarRushRoundResult } from '../types';
import {
  DIFFICULTY_CONFIGS,
  getMultiplierAt,
  getPlanetsList,
} from '../utils/stellarRush';

export interface StellarRushStepEvaluation {
  step: number;
  roll: number;
  survivalChance: number;
  survived: boolean;
  isCrashStep: boolean;
  isUnreached: boolean;
  multiplier: number;
}

export interface StellarRushFairResult {
  difficulty: StellarRushDifficulty;
  stepsCompleted: number;
  crashStep: number | null;
  finalMultiplier: number;
  cashedOut: boolean;
  stepFloats: StellarRushStepEvaluation[];
}

export const STELLAR_RUSH_GAME_ID = 'stellar-rush';
export const STELLAR_RUSH_GAME_NAME = 'Stellar Rush';

export const stellarRushFair = registerFairGame<StellarRushFairResult>({
  id: STELLAR_RUSH_GAME_ID,
  name: STELLAR_RUSH_GAME_NAME,
  theme: STELLAR_RUSH_THEME,
  Frame: lazy(() =>
    import('./StellarRushFairFrame').then((m) => ({ default: m.StellarRushFairFrame })),
  ),
  verify: (random, base) => {
    const difficulty: StellarRushDifficulty = base?.difficulty ?? 'medium';
    const config = DIFFICULTY_CONFIGS[difficulty];
    const maxSteps = config.maxPlanets;

    const rolls: number[] = [];
    const survivalChances: number[] = [];
    let crashStep: number | null = null;

    for (let step = 1; step <= maxSteps; step++) {
      const roll = random();
      const survivalProb = config.survivalRate;
      rolls.push(roll);
      survivalChances.push(survivalProb);
      if (roll >= survivalProb && crashStep === null) {
        crashStep = step;
      }
    }

    const stepsCompleted = base?.stepsCompleted ?? (crashStep ? crashStep - 1 : maxSteps);
    const cashedOut = base?.cashedOut ?? (crashStep === null || stepsCompleted < crashStep);

    const stepFloats: StellarRushStepEvaluation[] = [];
    for (let s = 1; s <= maxSteps; s++) {
      const roll = rolls[s - 1] ?? 0;
      const survivalChance = survivalChances[s - 1] ?? config.survivalRate;
      const isCrashStep = crashStep === s;
      const survived = roll < survivalChance;
      const isUnreached = s > (crashStep ?? maxSteps) || (cashedOut && s > stepsCompleted);

      stepFloats.push({
        step: s,
        roll,
        survivalChance,
        survived,
        isCrashStep,
        isUnreached,
        multiplier: getMultiplierAt(difficulty, s),
      });
    }

    const finalMultiplier = cashedOut
      ? getMultiplierAt(difficulty, stepsCompleted)
      : 0;

    return {
      difficulty,
      stepsCompleted,
      crashStep,
      finalMultiplier,
      cashedOut,
      stepFloats,
    };
  },
  fingerprint: (r) =>
    `StellarRush:${r.difficulty}:${r.stepsCompleted}:${r.finalMultiplier.toFixed(2)}x`,
  describe: (r) =>
    `Stellar Rush · Planet ${r.stepsCompleted} · ${r.finalMultiplier.toFixed(2)}x`,
});

export const stellarRushResultOf = (
  r: StellarRushRoundResult,
): StellarRushFairResult => {
  const planets = getPlanetsList(r.difficulty);
  const config = DIFFICULTY_CONFIGS[r.difficulty];

  const evaluations: StellarRushStepEvaluation[] = planets.map((p) => ({
    step: p.step,
    roll: 0.5,
    survivalChance: config.survivalRate,
    survived: r.crashedAtStep === null || p.step < r.crashedAtStep,
    isCrashStep: r.crashedAtStep === p.step,
    isUnreached:
      (r.crashedAtStep !== null && p.step > r.crashedAtStep) ||
      (r.cashedOutAtStep !== null && p.step > r.cashedOutAtStep),
    multiplier: p.multiplier,
  }));

  return {
    difficulty: r.difficulty,
    stepsCompleted: r.stepsCompleted,
    crashStep: r.crashedAtStep,
    finalMultiplier: r.finalMultiplier,
    cashedOut: r.cashedOutAtStep !== null,
    stepFloats: evaluations,
  };
};

export function stellarRushRoundSnapshot(
  r: StellarRushRoundResult,
): FairRoundSnapshot<StellarRushFairResult> {
  const seeds =
    r.serverSeedHash && r.clientSeed
      ? {
          serverSeedHash: r.serverSeedHash,
          serverSeed: r.serverSeed ?? null,
          clientSeed: r.clientSeed,
          nonce: r.nonce ?? 0,
          source: 'server' as const,
        }
      : null;

  return snapshotForRow(r.id, () => ({
    id: r.id,
    gameId: STELLAR_RUSH_GAME_ID,
    gameName: STELLAR_RUSH_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.bet,
    multiplier: r.finalMultiplier,
    payout: r.payout,
    outcome: r.outcome,
    result: stellarRushResultOf(r),
    seeds,
  }));
}

