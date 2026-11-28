import type { VerifierContext } from './types';
import { COLORS, drawRound } from '@/games/color-dice/utils/colorDice';
import type { ColorDiceBets, ColorDiceDice, ColorDiceSpark } from '@/games/color-dice/types';

export interface ColorDiceFairResult {
  game: 'color-dice';
  dice: ColorDiceDice;
  spark: ColorDiceSpark | null;
  /** Only when the round's board is known; otherwise the recorded round supplies it. */
  bets?: ColorDiceBets;
}

/** Replays the spark and the three dice from the seeds (six floats, see drawRound). */
export function verifyColorDice({ random, seeds }: VerifierContext): ColorDiceFairResult {
  const outcome = drawRound(random);
  const raw = seeds.options?.bets;
  if (!raw || typeof raw !== 'object') return { game: 'color-dice', ...outcome };

  const bets = Object.fromEntries(COLORS.map((c) => [c, Number(raw[c]) || 0])) as ColorDiceBets;
  return { game: 'color-dice', ...outcome, bets };
}
