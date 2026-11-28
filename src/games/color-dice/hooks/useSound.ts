import { useEffect } from 'react';
import { useGameSound, type SoundCue } from '../../core';
import { getPlatform } from '../../core/platform';
import { useColorDiceStore, type ColorDiceState } from '../store/colorDiceStore';

import bgSoundUrl from '../../../assets/games/color-dice/assets/sounds/bg-sound.mp3';
import loseUrl from '../../../assets/games/color-dice/assets/sounds/lose.mp3';
import normalUrl from '../../../assets/games/color-dice/assets/sounds/normal.mp3';
import winUrl from '../../../assets/games/color-dice/assets/sounds/win.mp3';

const CLIPS = {
  normal: normalUrl,
  win: winUrl,
  lose: loseUrl,
} as const;

type Clip = keyof typeof CLIPS;

/** The background track is mastered much louder than the clips; this keeps it under them. */
const BG_VOLUME = 0.2;

/** What counts as the player's first interaction: browsers block audio until then (touch only counts on release). */
const UNLOCK_EVENTS = ['pointerdown', 'pointerup', 'keydown'] as const;

const clipCache = new Map<Clip, HTMLAudioElement>();

/** The preloaded element for `name`, created on first use. */
function clipFor(name: Clip): HTMLAudioElement {
  let base = clipCache.get(name);
  if (!base) {
    base = new Audio(CLIPS[name]);
    base.preload = 'auto';
    clipCache.set(name, base);
  }
  return base;
}

/** Plays a clone of the clip, so quick repeats overlap instead of cutting each other off. */
function playClip(name: Clip) {
  const { sound } = getPlatform();
  if (!sound.isEnabled() || typeof Audio === 'undefined') return;
  const clip = clipFor(name).cloneNode() as HTMLAudioElement;
  clip.play().catch(() => {});
}

/** The normal clip as the dice start to tumble (auto's too; after a spark's wait), then the win or lose clip when the round settles. */
function detectClip(prev: ColorDiceState, next: ColorDiceState): Clip | null {
  if (next.rollId !== prev.rollId) return 'normal';
  const last = next.lastResult;
  if (!last || last === prev.lastResult) return null;
  return last.kind === 'win' ? 'win' : last.kind === 'loss' ? 'lose' : null;
}

/** Spark → chirp 1.6; the stake coming back (neither a win nor a loss) → chirp 1.1. */
function detectCue(prev: ColorDiceState, next: ColorDiceState): SoundCue | null {
  if (next.status === 'spark' && prev.status !== 'spark') return { chirp: 1.6 };
  const last = next.lastResult;
  return last && last !== prev.lastResult && last.kind === 'push' ? { chirp: 1.1 } : null;
}

export function useSound(): void {
  useGameSound(useColorDiceStore, detectCue);

  useEffect(() => {
    if (typeof Audio !== 'undefined') (Object.keys(CLIPS) as Clip[]).forEach(clipFor);
    let prev = useColorDiceStore.getState();
    return useColorDiceStore.subscribe((next) => {
      const clip = detectClip(prev, next);
      prev = next;
      if (clip) playClip(clip);
    });
  }, []);

  // The background track loops while the game is open, sound is on and the tab is visible.
  useEffect(() => {
    if (typeof Audio === 'undefined') return undefined;
    const { sound } = getPlatform();
    const bg = new Audio(bgSoundUrl);
    bg.loop = true;
    bg.volume = BG_VOLUME;
    const sync = () => {
      if (sound.isEnabled() && !document.hidden) bg.play().catch(() => {});
      else bg.pause();
    };
    sync();
    const unsub = sound.subscribe(sync);
    document.addEventListener('visibilitychange', sync);
    UNLOCK_EVENTS.forEach((e) => window.addEventListener(e, sync, { capture: true }));
    return () => {
      unsub();
      document.removeEventListener('visibilitychange', sync);
      UNLOCK_EVENTS.forEach((e) => window.removeEventListener(e, sync, { capture: true }));
      bg.pause();
    };
  }, []);
}
