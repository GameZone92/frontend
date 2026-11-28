import { useEffect } from 'react';
import { getPlatform } from '../../core/platform';
import { SLAM_S, URGENT_S, useSicBoStore, type SicBoState } from '../store/sicboStore';

import diceUrl from '../../../assets/games/fish-prawn-crab/sounds/dice_sound.mp3';
import loseUrl from '../../../assets/games/fish-prawn-crab/sounds/lose.mp3';
import tiedUrl from '../../../assets/games/fish-prawn-crab/sounds/tied.mp3';
import warningUrl from '../../../assets/games/fish-prawn-crab/sounds/warning.mp3';
import winUrl from '../../../assets/games/fish-prawn-crab/sounds/win.mp3';

const CLIPS = {
  dice: diceUrl,
  win: winUrl,
  tied: tiedUrl,
  lose: loseUrl,
  warning: warningUrl,
} as const;

type Clip = keyof typeof CLIPS;

const CLIP_NAMES = Object.keys(CLIPS) as Clip[];

/** The dice clip opens on silence: it starts here, so the rattle starts with the shake. */
const DICE_START_S = 0.15;
/** The rattle fades out over this long, ending as the shaker hits the table. */
const DICE_FADE_MS = 150;
const DICE_FADE_STEPS = 6;

/** The player's first gesture: browsers only start audio from one (touch only counts on release). */
const WARM_EVENTS = ['pointerup', 'keydown'] as const;

const clipCache = new Map<Clip, HTMLAudioElement>();

/** Clips playing for real (not the silent unlock), so the unlock leaves them on. */
const live = new Set<HTMLAudioElement>();

/** The preloaded element for `name`, created on first use. */
function clipFor(name: Clip): HTMLAudioElement {
  let clip = clipCache.get(name);
  if (!clip) {
    const created = new Audio(CLIPS[name]);
    created.preload = 'auto';
    created.addEventListener('ended', () => live.delete(created));
    clipCache.set(name, created);
    clip = created;
  }
  return clip;
}

function stopClip(name: Clip) {
  const clip = clipCache.get(name);
  if (!clip) return;
  live.delete(clip);
  clip.pause();
  clip.currentTime = 0;
  clip.volume = 1;
}

/** Plays `name` from `from` seconds in; a browser refusing it just leaves that moment silent. */
function playClip(name: Clip, from = 0) {
  if (!getPlatform().sound.isEnabled() || typeof Audio === 'undefined') return;
  const clip = clipFor(name);
  live.add(clip);
  clip.muted = false;
  clip.volume = 1;
  clip.currentTime = from;
  clip.play().catch(() => live.delete(clip));
}

/** The dice clip's pending fade (its start, then its steps). */
let diceFadeStart: number | null = null;
let diceFadeSteps: number | null = null;

function clearDiceFade() {
  if (diceFadeStart !== null) window.clearTimeout(diceFadeStart);
  if (diceFadeSteps !== null) window.clearInterval(diceFadeSteps);
  diceFadeStart = diceFadeSteps = null;
}

/**
 * The clip runs far longer than the shake: it rattles from the shaker's first
 * move and fades out to end as it slams down.
 */
function playDice() {
  clearDiceFade();
  playClip('dice', DICE_START_S);
  diceFadeStart = window.setTimeout(
    () => {
      diceFadeStart = null;
      const clip = clipCache.get('dice');
      if (!clip) return;
      let step = 0;
      diceFadeSteps = window.setInterval(() => {
        step++;
        clip.volume = Math.max(0, 1 - step / DICE_FADE_STEPS);
        if (step < DICE_FADE_STEPS) return;
        clearDiceFade();
        stopClip('dice');
      }, DICE_FADE_MS / DICE_FADE_STEPS);
    },
    SLAM_S * 1000 - DICE_FADE_MS,
  );
}

function stopAll() {
  clearDiceFade();
  CLIP_NAMES.forEach(stopClip);
}

/**
 * Some browsers only let an element start without a gesture once it has played
 * from one, and every clip here starts from the round's timers: play each
 * silently now. The gesture may be a bet that a clip started from, so that one stays on.
 */
function unlockClips() {
  if (typeof Audio === 'undefined') return;
  CLIP_NAMES.forEach((name) => {
    const clip = clipFor(name);
    if (live.has(clip)) return;
    clip.muted = true;
    clip
      .play()
      .then(() => {
        if (live.has(clip)) return;
        clip.pause();
        clip.currentTime = 0;
      })
      .catch(() => {})
      .finally(() => {
        clip.muted = false;
      });
  });
}

/** The warning's pending ticks for the betting window open now. */
let warningTicks: number[] = [];

function clearWarningTicks() {
  warningTicks.forEach((t) => window.clearTimeout(t));
  warningTicks = [];
}

/** One warning tick per second through the countdown's urgent seconds (only those still ahead). */
function armWarningTicks(s: SicBoState) {
  clearWarningTicks();
  if (s.phase !== 'betting' || s.phaseEndsAt === null) return;
  for (let left = URGENT_S; left >= 1; left--) {
    const wait = s.phaseEndsAt - left * 1000 - Date.now();
    if (wait >= 0) warningTicks.push(window.setTimeout(() => playClip('warning'), wait));
  }
}

/**
 * The bets closing → warning ticks; the shaker rattling → the dice clip, up to
 * the slam; the round settling → win or lose for the player's own result, tied
 * for a push or a round they sat out.
 */
export function useSound(): void {
  useEffect(() => {
    if (typeof Audio !== 'undefined') CLIP_NAMES.forEach(clipFor);
    let prev = useSicBoStore.getState();
    armWarningTicks(prev);
    const unsub = useSicBoStore.subscribe((next) => {
      const was = prev;
      prev = next;

      if (next.phase !== was.phase || next.phaseEndsAt !== was.phaseEndsAt) armWarningTicks(next);
      if (next.rollId !== was.rollId) playDice();

      // The round settles: a win or a loss plays its own clip; a push, or no stake at all, plays tied.
      if (next.phase === 'result' && was.phase !== 'result') {
        const kind = next.lastResult?.kind;
        playClip(kind === 'win' ? 'win' : kind === 'loss' ? 'lose' : 'tied');
      }
    });
    return () => {
      unsub();
      clearWarningTicks();
      stopAll();
    };
  }, []);

  // The footer's sound toggle silences a clip mid-play.
  useEffect(() => {
    const { sound } = getPlatform();
    return sound.subscribe(() => {
      if (!sound.isEnabled()) stopAll();
    });
  }, []);

  // Unlock the clips on the first gesture, so the timer-driven ones can play.
  useEffect(() => {
    const stopListening = () => WARM_EVENTS.forEach((e) => window.removeEventListener(e, warm, { capture: true }));
    const warm = () => {
      if (!getPlatform().sound.isEnabled()) return;
      unlockClips();
      stopListening();
    };
    WARM_EVENTS.forEach((e) => window.addEventListener(e, warm, { capture: true }));
    return stopListening;
  }, []);
}
