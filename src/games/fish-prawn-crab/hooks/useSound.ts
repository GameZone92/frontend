import { useGameSound, type SoundCue } from '../../core';
import { useFishPrawnCrabStore, type FishPrawnCrabState } from '../store/fishPrawnCrabStore';

/** The dice go → chirp 1.3; the player's round settled → win chirp (payout multiple), push chirp or loss boom. */
function detect(prev: FishPrawnCrabState, next: FishPrawnCrabState): SoundCue | null {
  const cue: SoundCue = {};
  if (next.rollId !== prev.rollId) cue.chirp = 1.3;

  const last = next.lastResult;
  if (last && last !== prev.lastResult) {
    if (last.kind === 'win') cue.chirp = Math.max(1.2, last.payout / last.totalStake);
    else if (last.kind === 'push') cue.chirp = 1.1;
    else cue.boom = true;
  }
  return cue.chirp != null || cue.boom ? cue : null;
}

export function useSound(): void {
  useGameSound(useFishPrawnCrabStore, detect);
}
