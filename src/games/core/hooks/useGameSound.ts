import { useEffect } from 'react';

import { getPlatform } from '../platform';

type Subscribable<S> = {
  getState: () => S;
  subscribe: (listener: (state: S) => void) => () => void;
};

export interface SoundCue {
  /** Win chirp; intensity usually the multiplier. */
  chirp?: number;
  /** Loss / bust boom. */
  boom?: boolean;
}

/**
 * Plays the platform's chirp / boom when a game store changes. `detect` gets
 * the previous and next state and returns the cue to play (or nothing). Sounds
 * respect the platform's sound setting.
 */
export function useGameSound<S>(
  store: Subscribable<S>,
  detect: (prev: S, next: S) => SoundCue | null | undefined,
): void {
  useEffect(() => {
    let prev = store.getState();
    const unsub = store.subscribe((next) => {
      const cue = detect(prev, next);
      prev = next;
      if (!cue) return;
      const { sound } = getPlatform();
      if (!sound.isEnabled()) return;
      if (cue.chirp != null) sound.chirp(cue.chirp);
      if (cue.boom) sound.boom();
    });
    return unsub;
    // `detect` is expected to be a module-level function.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store]);
}
