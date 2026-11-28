import { lazy } from 'react';
import {
  makeSnapshot,
  registerFairGame,
  storedSnapshot,
  type FairRoundSnapshot,
  type FairSeedInfo,
} from '../../core/fair';
import { SNAKES_THEME } from '../theme';
import type { SnakesDifficulty, SnakesRoll, SnakesRound } from '../types';
import { generateSnakesBoard, rollTwoDice } from '../utils/snakes';

export interface SnakesFairResult {
  difficulty: SnakesDifficulty;
  snakePositions: number[];
  rolls: SnakesRoll[];
  rollsCompleted: number;
  finalPosition: number;
  bitten: boolean;
}

export const SNAKES_GAME_ID = 'snakes';
export const SNAKES_GAME_NAME = 'Snakes';

export const snakesFair = registerFairGame<SnakesFairResult>({
  id: SNAKES_GAME_ID,
  name: SNAKES_GAME_NAME,
  theme: SNAKES_THEME,
  Frame: lazy(() => import('./SnakesFairFrame').then((m) => ({ default: m.SnakesFairFrame }))),
  verify: (random, base) => {
    const difficulty = base?.difficulty ?? 'medium';
    const { tiles, snakePositions } = generateSnakesBoard(difficulty);
    const snakeSet = new Set(snakePositions);

    const rolls: SnakesRoll[] = [];
    let currentPos = 0;
    let accumulatedMultiplier = 1;
    let bitten = false;

    const baseRolls = base?.rolls ?? [];
    for (let i = 0; i < baseRolls.length; i++) {
      const dice = rollTwoDice(random);
      const sum = dice[0] + dice[1];
      const fromPosition = 0;
      const toPosition = sum - 1;

      const isSnake = snakeSet.has(toPosition);
      const tile = tiles[toPosition];
      const tileMultiplier = isSnake ? 0 : (baseRolls[i]?.tileMultiplier ?? tile?.multiplier ?? 1.0);
      if (isSnake) {
        bitten = true;
        accumulatedMultiplier = 0;
      } else {
        accumulatedMultiplier = Math.round(accumulatedMultiplier * tileMultiplier * 100) / 100;
      }

      currentPos = toPosition;
      rolls.push({
        rollNumber: i + 1,
        dice,
        sum,
        fromPosition,
        toPosition,
        landedType: isSnake ? 'snake' : 'multiplier',
        tileMultiplier,
        accumulatedMultiplier,
        payout: 0,
      });

      if (isSnake) break;
    }

    return {
      difficulty,
      snakePositions,
      rolls,
      rollsCompleted: rolls.length,
      finalPosition: currentPos,
      bitten,
    };
  },
  fingerprint: (r) => `snakes:${r.snakePositions.join('+')}:${r.rollsCompleted}`,
  describe: (r) =>
    `${r.difficulty} · ${r.rollsCompleted} roll${r.rollsCompleted === 1 ? '' : 's'} · ${r.bitten ? 'Bitten' : 'Cashed out'}`,
});

export function snakesRoundSnapshot(r: SnakesRound): FairRoundSnapshot<SnakesFairResult> {
  const stored = storedSnapshot<SnakesFairResult>(r.id);
  const known = r.rolls != null && r.rolls.length > 0;
  if (!known && stored) return stored;

  const seeds: FairSeedInfo | null =
    r.serverSeedHash && r.clientSeed
      ? {
          serverSeedHash: r.serverSeedHash,
          serverSeed: r.serverSeed ?? null,
          clientSeed: r.clientSeed,
          nonce: r.nonce ?? 0,
          source: 'server',
        }
      : (stored?.seeds ?? null);

  return makeSnapshot<SnakesFairResult>({
    id: r.id,
    gameId: SNAKES_GAME_ID,
    gameName: SNAKES_GAME_NAME,
    placedAt: r.timestamp,
    placedBy: stored?.placedBy,
    bet: r.bet,
    multiplier: r.outcome === 'loss' ? 0 : r.multiplier,
    payout: r.outcome === 'loss' ? 0 : r.payout,
    outcome: r.outcome,
    seeds,
    result: {
      difficulty: r.difficulty,
      snakePositions: r.snakePositions ?? [],
      rolls: r.rolls ?? [],
      rollsCompleted: r.rollsCount,
      finalPosition: r.finalPosition,
      bitten: r.outcome === 'loss',
    },
    complete: known,
  });
}
