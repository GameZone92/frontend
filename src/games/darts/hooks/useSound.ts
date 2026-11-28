import { useEffect } from 'react';
import { getPlatform } from '../../core/platform';
import { useDartsStore, type DartsState } from '../store/dartsStore';

import betDartUrl from '../../../assets/games/darts/bet_dart.mp3';
import loseDartUrl from '../../../assets/games/darts/lose_dart.mp3';
import winDartUrl from '../../../assets/games/darts/win_dart.mp3';

const CLIPS = {
  bet: betDartUrl,
  lose: loseDartUrl,
  win: winDartUrl,
} as const;

type Clip = keyof typeof CLIPS;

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

/** The bet clip as a new dart is thrown, then the win or lose clip when it lands. */
function detect(prev: DartsState, next: DartsState): Clip | null {
  if (next.status === 'throwing' && next.current?.id !== prev.current?.id) return 'bet';
  const last = next.lastResult;
  if (!last || last.roundId === prev.lastResult?.roundId) return null;
  return last.kind === 'win' ? 'win' : 'lose';
}

export function useSound(): void {
  useEffect(() => {
    if (typeof Audio !== 'undefined') (Object.keys(CLIPS) as Clip[]).forEach(clipFor);
    let prev = useDartsStore.getState();
    return useDartsStore.subscribe((next) => {
      const clip = detect(prev, next);
      prev = next;
      if (clip) playClip(clip);
    });
  }, []);
}
