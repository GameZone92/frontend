import { useGameSound, type SoundCue } from '../../core';
import { useRussianRouletteStore, type RussianRouletteState } from '../store/russianRouletteStore';
import { multiplierOf } from '../utils/russianRoulette';

/**
 * The gun going off → boom. Surviving your own shot → chirp (the multiplier
 * you banked). The enemy going down → chirp (the payout multiplier).
 */
function detect(prev: RussianRouletteState, next: RussianRouletteState): SoundCue | null {
  if (prev.status !== 'firing' && next.status === 'firing' && next.shot?.fired) {
    return { boom: true };
  }
  const last = next.lastResult;
  if (last && last.id !== prev.lastResult?.id && last.kind === 'win') {
    return { chirp: last.multiplier };
  }
  if (
    prev.status === 'firing' &&
    next.status === 'ready' &&
    next.shot?.shooter === 'player' &&
    next.shots.length > prev.shots.length
  ) {
    return { chirp: multiplierOf(next.bullets, next.shots) };
  }
  return null;
}

export function useSound(): void {
  useGameSound(useRussianRouletteStore, detect);
}
