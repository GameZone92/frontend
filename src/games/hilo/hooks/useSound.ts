import { useGameSound, type SoundCue } from '../../core';
import { useHiloStore, type HiloState } from '../store/hiloStore';

const drawId = (s: HiloState) =>
  s.lastDraw ? `${s.lastDraw.from.id}->${s.lastDraw.to.id}` : null;

const cashoutId = (s: HiloState) =>
  s.lastResult && s.lastResult.kind === 'win'
    ? `cashout-${s.lastResult.multiplier}-${s.lastResult.steps}`
    : null;

/** Correct pick → chirp (running multiplier); wrong pick → boom; cash-out → chirp (final multiplier). */
function detect(prev: HiloState, next: HiloState): SoundCue | null {
  const cue: SoundCue = {};
  if (next.lastDraw && drawId(prev) !== drawId(next)) {
    if (next.lastDraw.won) cue.chirp = Math.max(1, next.multiplier);
    else cue.boom = true;
  }
  const cashout = cashoutId(next);
  if (next.lastResult && cashout && cashout !== cashoutId(prev)) {
    cue.chirp = next.lastResult.multiplier;
  }
  return cue.chirp != null || cue.boom ? cue : null;
}

export function useSound(): void {
  useGameSound(useHiloStore, detect);
}
