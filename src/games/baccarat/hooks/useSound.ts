import { useGameSound, type SoundCue } from '../../core';
import { useBaccaratStore, type BaccaratState } from '../store/baccaratStore';

const visibleCount = (s: BaccaratState) =>
  s.visiblePlayerHand.length + s.visibleBankerHand.length;

const resultId = (s: BaccaratState) => {
  const last = s.lastResult;
  return last ? `${last.outcome}-${last.playerTotal}-${last.bankerTotal}-${last.payout}` : null;
};

/** Card revealed → chirp 1.3; settled → win chirp (payout multiple), push chirp or loss boom. */
function detect(prev: BaccaratState, next: BaccaratState): SoundCue | null {
  const cue: SoundCue = {};
  const count = visibleCount(next);
  if (count > visibleCount(prev) && count > 0) cue.chirp = 1.3;

  const last = next.lastResult;
  if (last && resultId(prev) !== resultId(next)) {
    if (last.kind === 'win') {
      const mult = last.totalStake > 0 ? last.payout / last.totalStake : 1.5;
      cue.chirp = Math.max(1.2, mult);
    } else if (last.kind === 'push') {
      cue.chirp = 1.1;
    } else {
      cue.boom = true;
    }
  }
  return cue.chirp != null || cue.boom ? cue : null;
}

export function useSound(): void {
  useGameSound(useBaccaratStore, detect);
}
