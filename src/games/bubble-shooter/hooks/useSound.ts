import { useEffect } from 'react';
import { getPlatform } from '../../core/platform';
import { useBubbleShooterStore } from '../store/bubbleShooterStore';
import { BIGWIN_SOUND_AFTER_MS, FURY_MS, WIN_SOUND_AFTER_MS, paceOf } from '../utils/timing';

import axeUrl from '../../../assets/games/bubble-shooter/sounds/axe.mp3';
import bigwinUrl from '../../../assets/games/bubble-shooter/sounds/bigwin.mp3';
import bomUrl from '../../../assets/games/bubble-shooter/sounds/bom.mp3';
import crazyUrl from '../../../assets/games/bubble-shooter/sounds/crazy.mp3';
import loseUrl from '../../../assets/games/bubble-shooter/sounds/lose.mp3';
import reboundUrl from '../../../assets/games/bubble-shooter/sounds/rebound.mp3';
import winUrl from '../../../assets/games/bubble-shooter/sounds/win.mp3';

/**
 * axe: the croc starts its swing. bom: the bubble bursts. win: it broke (after
 * the bom). bigwin: the jackpot (with its popup), or any pop paying BIG_WIN_X
 * or more. lose: the bubble held. crazy: the croc gets angry (once per fit).
 * rebound: the new axe lands in its hand after a miss.
 */
const CLIPS = {
  axe: axeUrl,
  bigwin: bigwinUrl,
  bom: bomUrl,
  crazy: crazyUrl,
  lose: loseUrl,
  rebound: reboundUrl,
  win: winUrl,
} as const;

type Clip = keyof typeof CLIPS;
const CLIP_NAMES = Object.keys(CLIPS) as Clip[];

/** A pop paying this multiplier or more is a major prize: bigwin instead of win. */
const BIG_WIN_X = 10;
/** The crazy clip runs far longer than the fit of fury: it fades out over this long as the fire dies. */
const CRAZY_FADE_MS = 400;
const FADE_STEPS = 8;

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

/** Plays `name` from the start (restarting it if it is still playing, so a clip never stacks on itself). */
function playClip(name: Clip) {
  if (!getPlatform().sound.isEnabled() || typeof Audio === 'undefined') return;
  const clip = clipFor(name);
  live.add(clip);
  clip.muted = false;
  clip.volume = 1;
  clip.currentTime = 0;
  clip.play().catch(() => live.delete(clip));
}

/** Pending sounds by slot: scheduling a slot again replaces what was waiting in it. */
const pending = new Map<string, number>();

function schedule(slot: string, fn: () => void, ms: number) {
  const was = pending.get(slot);
  if (was !== undefined) window.clearTimeout(was);
  pending.set(
    slot,
    window.setTimeout(() => {
      pending.delete(slot);
      fn();
    }, Math.max(0, ms)),
  );
}

function clearPending() {
  pending.forEach((t) => window.clearTimeout(t));
  pending.clear();
}

/** Fades the crazy clip out and stops it. */
function fadeCrazy() {
  const clip = clipCache.get('crazy');
  if (!clip || !live.has(clip)) return;
  let step = 0;
  const tick = () => {
    step++;
    clip.volume = Math.max(0, 1 - step / FADE_STEPS);
    if (step < FADE_STEPS) schedule('crazy-fade', tick, CRAZY_FADE_MS / FADE_STEPS);
    else stopClip('crazy');
  };
  tick();
}

function stopAll() {
  clearPending();
  CLIP_NAMES.forEach(stopClip);
}

/**
 * Some browsers only let an element start without a gesture once it has played
 * from one, and most clips here start from the throw's timers: play each
 * silently now. The gesture may be a chop that a clip started from, so that one stays on.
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

/**
 * Every sound keys off one change in the store (a new throw, a new bet record,
 * a new fit of fury, a throw's result arriving), so a re-render never plays one
 * twice, and each is timed to its animation.
 */
export function useSound(): void {
  useEffect(() => {
    if (typeof Audio !== 'undefined') CLIP_NAMES.forEach(clipFor);
    const unsub = useBubbleShooterStore.subscribe((next, prev) => {
      const t = next.throw;

      // A throw starts: the axe whooshes as it leaves the croc's hands, at the top of the wind-up.
      if (t && t.no !== prev.throw?.no && next.phase === 'throwing') {
        const p = paceOf(t.fast);
        schedule('axe', () => playClip('axe'), p.ready + p.windup);
      }

      // The blade lands: the bubble bursts (bom, then win, or bigwin for the jackpot with its popup) or holds (lose).
      const bet = next.lastBet;
      if (bet && bet.id !== prev.lastBet?.id) {
        if (bet.popped) {
          playClip('bom');
          const big = bet.kind === 'gift' || bet.multiplier >= BIG_WIN_X;
          schedule('win', () => playClip(big ? 'bigwin' : 'win'), bet.kind === 'gift' ? BIGWIN_SOUND_AFTER_MS : WIN_SOUND_AFTER_MS);
        } else {
          playClip('lose');
        }
      }

      // After a miss: rebound as the new axe lands in the croc's hand (after the fit of fury, if one comes).
      if (t?.result && !t.result.popped && !(prev.throw?.no === t.no && prev.throw.result)) {
        schedule('rebound', () => playClip('rebound'), t.rearmMs ?? paceOf(t.fast).miss);
      }

      // A fit of fury: crazy once as it gets angry, faded out as the fire dies.
      if (next.fury !== prev.fury) {
        playClip('crazy');
        schedule('crazy-fade', fadeCrazy, FURY_MS - CRAZY_FADE_MS);
      }
    });
    return () => {
      unsub();
      stopAll();
    };
  }, []);

  // The footer's sound toggle silences a clip mid-play, and anything waiting to play.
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
