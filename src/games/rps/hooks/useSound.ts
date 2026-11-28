import { useGameSound, type SoundCue } from '../../core';
import { useRpsStore, type RpsState } from '../store/rpsStore';

const resultId = (s: RpsState) => s.lastResult?.id ?? null;

/** Won throw → chirp (running multiplier); bust → boom; cash-out → chirp (final multiplier). */
function detect(prev: RpsState, next: RpsState): SoundCue | null {
  if (next.status === 'playing' && next.throws.length > prev.throws.length) {
    const last = next.throws[next.throws.length - 1];
    return last?.outcome === 'win' ? { chirp: next.multiplier } : null;
  }
  const id = resultId(next);
  if (next.lastResult && id !== resultId(prev)) {
    return next.lastResult.kind === 'win'
      ? { chirp: next.lastResult.multiplier }
      : { boom: true };
  }
  return null;
}

export function useSound(): void {
  useGameSound(useRpsStore, detect);
}
