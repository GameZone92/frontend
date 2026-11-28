import { lazy } from 'react';
import { registerFairGame, snapshotForRow, type FairRoundSnapshot } from '../../core/fair';
import { createFairRandom } from '../../core/fair/engine';
import { PUMP_THEME } from '../theme';
import type { PumpDifficulty, PumpRound } from '../types';
import {
  getLadder,
  getMultiplierAt,
  getStepSurvivalChance,
} from '../utils/pump';

export interface PumpStepEvaluation {
  step: number;
  roll: number;
  survivalChance: number;
  survived: boolean;
  isBurstStep: boolean;
  isUnreached: boolean;
  multiplier: number;
}

export interface PumpFairResult {
  difficulty: PumpDifficulty;
  pumpsCompleted: number;
  burstStep: number | null;
  finalMultiplier: number;
  cashedOut: boolean;
  stepFloats: PumpStepEvaluation[];
}

export const PUMP_GAME_ID = 'pump';
export const PUMP_GAME_NAME = 'Pump';

export const pumpFair = registerFairGame<PumpFairResult>({
  id: PUMP_GAME_ID,
  name: PUMP_GAME_NAME,
  theme: PUMP_THEME,
  Frame: lazy(() =>
    import('./PumpFairFrame').then((m) => ({ default: m.PumpFairFrame })),
  ),
  verify: (random, base) => {
    const difficulty = base?.difficulty ?? 'medium';
    const ladder = getLadder(difficulty);
    const maxSteps = ladder.length;

    // First pass: generate rolls and identify burst point
    const rolls: number[] = [];
    const survivalChances: number[] = [];
    let burstStep: number | null = null;

    for (let step = 1; step <= maxSteps; step++) {
      const roll = random();
      const survivalProb = getStepSurvivalChance(difficulty, step);
      rolls.push(roll);
      survivalChances.push(survivalProb);
      if (roll >= survivalProb && burstStep === null) {
        burstStep = step;
      }
    }

    const stepFloats: PumpStepEvaluation[] = [];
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

    const pumpsCompleted = base?.pumpsCompleted ?? (burstStep ? burstStep - 1 : maxSteps);
    const cashedOut = base?.cashedOut ?? (base ? burstStep === null || pumpsCompleted < burstStep : false);
    const finalMultiplier = cashedOut
      ? getMultiplierAt(difficulty, pumpsCompleted)
      : 0;

    return {
      difficulty,
      pumpsCompleted,
      burstStep,
      finalMultiplier,
      cashedOut,
      stepFloats,
    };
  },
  fingerprint: (r) => `pump:${r.difficulty}:${r.pumpsCompleted}:${r.burstStep ?? 'safe'}`,
  describe: (r) =>
    `${r.difficulty} · ${r.pumpsCompleted} pump${r.pumpsCompleted === 1 ? '' : 's'} · ${r.cashedOut ? 'Cashed out' : 'Popped'}`,
});

export function pumpRoundSnapshot(r: PumpRound): FairRoundSnapshot<PumpFairResult> {
  const seeds =
    r.serverSeedHash && r.clientSeed
      ? {
          serverSeedHash: r.serverSeedHash,
          serverSeed: r.serverSeed ?? null,
          clientSeed: r.clientSeed,
          nonce: r.nonce ?? 0,
          source: 'server' as const,
        }
      : r.fairSeeds ?? null;

  const resultBase: PumpFairResult = {
    difficulty: r.difficulty,
    pumpsCompleted: r.pumpsCompleted,
    burstStep: r.burstStep ?? null,
    finalMultiplier: r.multiplier,
    cashedOut: r.outcome === 'win',
    stepFloats: [],
  };

  const computedResult =
    seeds?.serverSeed
      ? pumpFair.verify(
          createFairRandom({
            serverSeed: seeds.serverSeed,
            clientSeed: seeds.clientSeed,
            nonce: seeds.nonce,
          }),
          resultBase,
        )
      : resultBase;

  return snapshotForRow(r.id, () => ({
    id: r.id,
    gameId: PUMP_GAME_ID,
    gameName: PUMP_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.bet,
    multiplier: r.outcome === 'loss' ? 0 : r.multiplier,
    payout: r.outcome === 'loss' ? 0 : r.payout,
    outcome: r.outcome,
    result: computedResult,
    seeds,
    complete: true,
  }));
}
