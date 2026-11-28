import { useGameSound, type SoundCue } from '../../core';
import { useTeenPattiStore, type TeenPattiState } from '../store/teenPattiStore';

/** Card turned → chirp 1.3; the player's round settled → win chirp (payout multiple), push chirp or loss boom. */
function detect(prev: TeenPattiState, next: TeenPattiState): SoundCue | null {
  const cue: SoundCue = {};
  if (next.dealt > prev.dealt && next.phase === 'dealing') cue.chirp = 1.3;

  const last = next.lastResult;
  if (last && last !== prev.lastResult) {
    if (last.kind === 'win') cue.chirp = Math.max(1.2, last.payout / last.totalStake);
    else if (last.kind === 'push') cue.chirp = 1.1;
    else cue.boom = true;
  }
  return cue.chirp != null || cue.boom ? cue : null;
}

export function useSound(): void {
  useGameSound(useTeenPattiStore, detect);
}
