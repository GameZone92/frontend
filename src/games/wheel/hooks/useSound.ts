import { useEffect } from 'react';
import { getPlatform } from '../../core/platform';
import { useWheelStore, type WheelState } from '../store/wheelStore';

import loseUrl from '../../../assets/games/wheel/assets/sounds/lose.mp3';
import spinUrl from '../../../assets/games/wheel/assets/sounds/spin.mp3';
import winUrl from '../../../assets/games/wheel/assets/sounds/win.mp3';

const CLIPS = {
  spin: spinUrl,
  win: winUrl,
  lose: loseUrl,
} as const;

type Clip = keyof typeof CLIPS;

/** The player's first gesture: browsers only start audio from one (touch only counts on release). */
const UNLOCK_EVENTS = ['pointerup', 'keydown'] as const;

const clipCache = new Map<Clip, HTMLAudioElement>();

/** The clip sounding now: only one ever does, so the spin never overlaps the result. */
let current: HTMLAudioElement | null = null;

/** The preloaded element for `name`, created on first use. */
function clipFor(name: Clip): HTMLAudioElement {
  let clip = clipCache.get(name);
  if (!clip) {
    clip = new Audio(CLIPS[name]);
    clip.preload = 'auto';
    clipCache.set(name, clip);
  }
  return clip;
}

function stopClip() {
  if (!current) return;
  current.pause();
  current.currentTime = 0;
  current = null;
}

/** Plays `name` in place of whatever is sounding; a browser refusing it just leaves the round silent. */
function playClip(name: Clip) {
  stopClip();
  if (!getPlatform().sound.isEnabled() || typeof Audio === 'undefined') return;
  const clip = clipFor(name);
  current = clip;
  clip.currentTime = 0;
  clip.play().catch(() => {
    if (current === clip) current = null;
  });
}

/**
 * Some browsers (iOS Safari) only let an element start without a gesture once it
 * has played from one. A live spin starts after the server answers and the result
 * clips start from the settle timer, so play each clip silently on the first
 * gesture. That gesture may be the spin itself, so a clip it started stays on.
 */
function unlockClips() {
  if (typeof Audio === 'undefined') return;
  (Object.keys(CLIPS) as Clip[]).forEach((name) => {
    const clip = clipFor(name);
    clip.muted = true;
    clip
      .play()
      .then(() => {
        if (clip === current) return;
        clip.pause();
        clip.currentTime = 0;
      })
      .catch(() => {})
      .finally(() => {
        clip.muted = false;
      });
  });
}

/** The spin clip as the wheel starts turning, then the win or lose clip as it stops. */
function detect(prev: WheelState, next: WheelState): Clip | 'stop' | null {
  const wasSpinning = prev.status === 'spinning';
  const isSpinning = next.status === 'spinning';
  if (!wasSpinning && isSpinning) return 'spin';
  if (!wasSpinning || isSpinning) return null;
  // A reset mid-spin (logout, demo toggle) leaves no result: just go quiet.
  if (next.lastResult?.kind === 'win') return 'win';
  if (next.lastResult?.kind === 'loss') return 'lose';
  return 'stop';
}

export function useSound(): void {
  useEffect(() => {
    if (typeof Audio !== 'undefined') (Object.keys(CLIPS) as Clip[]).forEach(clipFor);
    let prev = useWheelStore.getState();
    const unsub = useWheelStore.subscribe((next) => {
      const cue = detect(prev, next);
      prev = next;
      if (cue === 'stop') stopClip();
      else if (cue) playClip(cue);
    });
    return () => {
      unsub();
      stopClip();
    };
  }, []);

  // The footer's sound toggle silences a clip mid-play.
  useEffect(() => {
    const { sound } = getPlatform();
    return sound.subscribe(() => {
      if (!sound.isEnabled()) stopClip();
    });
  }, []);

  useEffect(() => {
    const stopListening = () =>
      UNLOCK_EVENTS.forEach((e) => window.removeEventListener(e, unlock, { capture: true }));
    const unlock = () => {
      unlockClips();
      stopListening();
    };
    UNLOCK_EVENTS.forEach((e) => window.addEventListener(e, unlock, { capture: true }));
    return stopListening;
  }, []);
}
