import { useGameSound, type SoundCue } from '../../core/hooks/useGameSound';
import { useBarsStore, type BarsState } from '../store/barsStore';

function detectCue(prev: BarsState, next: BarsState): SoundCue | null {
  if (prev.status !== 'settled' && next.status === 'settled') {
    if (next.lastResult && next.lastResult.outcome === 'win') {
      return { chirp: Math.max(1, next.lastResult.multiplier) };
    }
    if (next.lastResult && next.lastResult.outcome === 'loss') {
      return { boom: true };
    }
  }
  return null;
}

export function useSound(): void {
  useGameSound(useBarsStore, detectCue);
}
