import { useGameSound, type SoundCue } from '../../core';
import { useInOutStore, type InOutStoreState } from '../store/inOutStore';

function detect(prev: InOutStoreState, next: InOutStoreState): SoundCue | null {
  const cue: SoundCue = {};

  // Card dealt chirp
  const prevCards = prev.visibleDealtSteps.length;
  const nextCards = next.visibleDealtSteps.length;
  if (nextCards > prevCards) {
    cue.chirp = 1.25 + (nextCards % 5) * 0.05;
  }

  // Round resolved
  if (prev.status === 'dealing' && next.status === 'settled') {
    if (next.lastResult && next.lastResult.kind === 'win') {
      cue.chirp = 2.1;
    } else if (next.lastResult && next.lastResult.kind === 'loss') {
      cue.boom = true;
    }
  }

  return cue.chirp != null || cue.boom ? cue : null;
}

export function useSound(): void {
  useGameSound(useInOutStore, detect);
}
