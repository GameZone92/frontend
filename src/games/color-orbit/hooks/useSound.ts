import { useEffect, useRef } from 'react';
import { useGameSound, type SoundCue } from '../../core';
import { getPlatform } from '../../core/platform';
import { useColorOrbitStore, type ColorOrbitState } from '../store/colorOrbitStore';

import loseUrl from '../../../assets/games/ring-of-fortune/assets/sounds/lose.mp3';
import spinUrl from '../../../assets/games/ring-of-fortune/assets/sounds/spin.mp3';
import winUrl from '../../../assets/games/ring-of-fortune/assets/sounds/win.mp3';

const CLIPS = {
  spin: spinUrl,
  win: winUrl,
  lose: loseUrl,
} as const;

type Clip = keyof typeof CLIPS;

/** The player's first gesture: browsers only start audio from one (touch only counts on release). */
const WARM_EVENTS = ['pointerup', 'keydown'] as const;

const clipCache = new Map<Clip, HTMLAudioElement>();

/** The clip sounding now: only one ever does, so nothing overlaps. */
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
  clip.play().catch(() => {
    if (current === clip) current = null;
  });
}

/**
 * Some browsers only let an element start without a gesture once it has played
 * from one, and the win and lose clips start from the settle timer: play each
 * silently now. The gesture may be the bet itself, so a clip it started stays on.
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

/** The stake coming back has no clip of its own (neither a win nor a loss): a plain chirp. */
function detectCue(prev: ColorOrbitState, next: ColorOrbitState): SoundCue | null {
  const last = next.lastResult;
  return last && last !== prev.lastResult && last.kind === 'push' ? { chirp: 1 } : null;
}

export function useSound(): void {
  useGameSound(useColorOrbitStore, detectCue);

  // Settling ends the spin clip, then a win or a loss plays its own; a void bet just goes quiet.
  useEffect(() => {
    if (typeof Audio !== 'undefined') (Object.keys(CLIPS) as Clip[]).forEach(clipFor);
    let prev = useColorOrbitStore.getState();
    const unsub = useColorOrbitStore.subscribe((next) => {
      const settled = prev.status === 'spinning' && next.status === 'idle';
      prev = next;
      if (!settled) return;
      stopClip();
      if (next.lastResult?.kind === 'win') playClip('win');
      if (next.lastResult?.kind === 'loss') playClip('lose');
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

  // The sound engine holds up the page while it starts: have it ready on the first gesture, so the first bet's
  // spin and chirp aren't kept waiting for it. The clips get unlocked with it.
  useEffect(() => {
    const stopListening = () => WARM_EVENTS.forEach((e) => window.removeEventListener(e, warm, { capture: true }));
    const warm = () => {
      const { sound } = getPlatform();
      if (!sound.isEnabled()) return;
      sound.warm?.();
      unlockClips();
      stopListening();
    };
    WARM_EVENTS.forEach((e) => window.addEventListener(e, warm, { capture: true }));
    return stopListening;
  }, []);
}

/**
 * The wheel's clip for a new spin, for the component that renders the ring: it
 * plays with the render that starts the ring, not ahead of it, however long
 * that render takes.
 */
export function useSpinSound(spinId: number): void {
  const lastSpin = useRef(spinId);
  useEffect(() => {
    if (spinId === lastSpin.current) return;
    lastSpin.current = spinId;
    playClip('spin');
  }, [spinId]);
}
