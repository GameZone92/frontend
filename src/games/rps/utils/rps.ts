import type { RpsMove, RpsOutcome } from '../types';

export const RPS_MOVES: readonly RpsMove[] = ['rock', 'paper', 'scissors'];

const HOUSE_EDGE = 0.02;

/** Wins after which the run cashes out on its own (1003.52x); matches the backend's MAX_RPS_ROUNDS. */
export const MAX_WINS = 10;

const BEATS: Record<RpsMove, RpsMove> = {
  rock: 'scissors',
  paper: 'rock',
  scissors: 'paper',
};

/** The opponent's hand. `random` is the round's seeded float source (see core/fair). */
export function drawOpponentMove(random: () => number = Math.random): RpsMove {
  return (
    RPS_MOVES[
      Math.min(RPS_MOVES.length - 1, Math.floor(random() * RPS_MOVES.length))
    ] ?? 'rock'
  );
}

export function throwOutcome(player: RpsMove, opponent: RpsMove): RpsOutcome {
  if (player === opponent) return 'draw';
  return BEATS[player] === opponent ? 'win' : 'loss';
}

/**
 * Cash-out multiplier after `wins` wins: (1 - edge) * 2^wins, floored to cents
 * exactly as the backend does (1.96x, 3.92x, 7.84x …). Draws leave it unchanged.
 */
export function multiplierFor(wins: number): number {
  if (wins <= 0) return 1;
  return Math.floor((1 - HOUSE_EDGE) * Math.pow(2, wins) * 100) / 100;
}

export function multiplierTone(m: number): 'low' | 'mid' | 'high' | 'mega' {
  if (m < 2) return 'low';
  if (m < 4) return 'mid';
  if (m < 20) return 'high';
  return 'mega';
}

export function moveLabel(move: RpsMove): string {
  return move === 'rock' ? 'Rock' : move === 'paper' ? 'Paper' : 'Scissors';
}

/** Wins banked after each throw of a run (the multiplier shown under that throw). */
export function winsAfterEach(
  throws: ReadonlyArray<{ outcome: RpsOutcome }>,
): number[] {
  return throws.reduce<number[]>((acc, t) => {
    acc.push((acc[acc.length - 1] ?? 0) + (t.outcome === 'win' ? 1 : 0));
    return acc;
  }, []);
}

export function countOutcomes(throws: ReadonlyArray<{ outcome: RpsOutcome }>) {
  return {
    wins: throws.filter((t) => t.outcome === 'win').length,
    draws: throws.filter((t) => t.outcome === 'draw').length,
  };
}
