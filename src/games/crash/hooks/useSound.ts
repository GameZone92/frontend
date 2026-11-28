import { useGameSound, type SoundCue } from '../../core';
import { useCrashStore, type CrashGameState } from '../store/crashStore';

function detect(prev: CrashGameState, next: CrashGameState): SoundCue | null {
  const cashedOut = prev.cashedOutAt == null && next.cashedOutAt != null;
  const crashed = prev.status !== 'crashed' && next.status === 'crashed';
  if (!cashedOut && !crashed) return null;
  return {
    chirp: cashedOut && next.cashedOutAt != null ? next.cashedOutAt : undefined,
    boom: crashed,
  };
}

export function useSound(): void {
  useGameSound(useCrashStore, detect);
}
