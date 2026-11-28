import { useEffect } from 'react';
import bonusUrl from '../../../assets/games/twist/sounds/bonus.mp3';
import darkDiamondUrl from '../../../assets/games/twist/sounds/darkDiamond.mp3';
import outSuccessUrl from '../../../assets/games/twist/sounds/outSuccess.mp3';
import rollUrl from '../../../assets/games/twist/sounds/roll.mp3';
import skullUrl from '../../../assets/games/twist/sounds/skull.mp3';
import successUrl from '../../../assets/games/twist/sounds/success.mp3';
import { getPlatform } from '../../core/platform';
import { useTwistStore, type TwistState } from '../store/twistStore';
import type { TwistSymbol } from '../types';

type Sample = 'roll' | 'success' | 'outSuccess' | 'darkDiamond' | 'skull' | 'bonus';

const SAMPLE_URLS: Record<Sample, string> = {
  roll: rollUrl,
  success: successUrl,
  outSuccess: outSuccessUrl,
  darkDiamond: darkDiamondUrl,
  skull: skullUrl,
  bonus: bonusUrl,
};

const VOLUME: Record<Sample, number> = {
  roll: 0.7,
  success: 0.85,
  outSuccess: 0.85,
  darkDiamond: 0.85,
  skull: 0.9,
  bonus: 0.85,
};

/** Sound for each symbol as it lands. */
const LANDING: Record<TwistSymbol, Sample> = {
  emerald: 'success', // green
  amber: 'success', // orange
  amethyst: 'outSuccess', // purple
  neutral: 'darkDiamond', // grey stone
  dark_gem: 'skull', // red skull
};

/** The roll clip runs ~2s but the wheel stops after 0.65s: fade it out this fast on landing. */
const ROLL_FADE_MS = 90;
/** Gap between a landing gem's sound and the jackpot bonus sound that follows it. */
const BONUS_DELAY_MS = 220;

type Voice = { src: AudioBufferSourceNode; gain: GainNode };

/**
 * Plays Twist's sound files through Web Audio (starts in step with the animation and
 * overlapping spins don't cut each other off). One instance for the page, so the files are
 * fetched and decoded once however often the game is opened.
 */
class TwistAudio {
  private ctx: AudioContext | null = null;
  private buffers: Partial<Record<Sample, AudioBuffer>> = {};
  private loading: Promise<void> | null = null;
  private roll: Voice | null = null;

  /** Fetch and decode every file. An offline context decodes without waiting for a click. */
  preload(): Promise<void> {
    if (!this.loading) {
      this.loading = (async () => {
        const decoder = new OfflineAudioContext(2, 1, 44100);
        await Promise.all(
          (Object.keys(SAMPLE_URLS) as Sample[]).map(async (name) => {
            try {
              const res = await fetch(SAMPLE_URLS[name]);
              this.buffers[name] = await decoder.decodeAudioData(await res.arrayBuffer());
            } catch {
              // That one sound stays silent; the rest still play.
            }
          }),
        );
      })();
    }
    return this.loading;
  }

  /** The live context, or null while the footer's sound toggle is off. */
  private context(): AudioContext | null {
    if (!getPlatform().sound.isEnabled()) return null;
    try {
      if (!this.ctx || this.ctx.state === 'closed') {
        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.ctx = new Ctx();
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume().catch(() => {});
      return this.ctx;
    } catch {
      return null;
    }
  }

  play(name: Sample, delayMs = 0): Voice | null {
    const ctx = this.context();
    const buffer = this.buffers[name];
    if (!ctx || !buffer) return null;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.value = VOLUME[name];
    src.connect(gain).connect(ctx.destination);
    src.start(ctx.currentTime + delayMs / 1000);
    return { src, gain };
  }

  /** Roll sound for a new spin (cuts off a previous one still playing). */
  startRoll() {
    this.stopRoll(0);
    const voice = this.play('roll');
    if (!voice) return;
    this.roll = voice;
    voice.src.onended = () => {
      if (this.roll === voice) this.roll = null;
    };
  }

  /** Fade the roll sound out (the wheel has stopped). */
  stopRoll(fadeMs = ROLL_FADE_MS) {
    const voice = this.roll;
    this.roll = null;
    if (!voice || !this.ctx) return;
    const now = this.ctx.currentTime;
    const end = now + fadeMs / 1000;
    voice.gain.gain.cancelScheduledValues(now);
    voice.gain.gain.setValueAtTime(voice.gain.gain.value, now);
    voice.gain.gain.linearRampToValueAtTime(0, end);
    try {
      voice.src.stop(end + 0.01);
    } catch {
      // already stopped
    }
  }

  /** Cash-out chime (C-major arpeggio); there is no file for it. */
  chime() {
    const ctx = this.context();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const t = now + i * 0.07;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.1, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.4);
    });
  }
}

const twistAudio = new TwistAudio();

/**
 * Twist's sounds, played from store changes while the game is mounted (call it once, from
 * TwistContent):
 * - spin starts: `roll`, faded out when the wheel stops (`spinning` lasts as long as the
 *   stage's wheel animation, so its end is the landing)
 * - lands: green / orange `success`, purple `outSuccess`, grey stone `darkDiamond`,
 *   skull `skull`; any bust plays `skull`
 * - jackpot bonus: the gem's sound, then `bonus`
 * - cash out (latest or all): a synth chime
 * All of it follows the footer's sound toggle.
 */
export function useTwistSound(): void {
  useEffect(() => {
    void twistAudio.preload();

    let prev: TwistState = useTwistStore.getState();
    const unsubscribe = useTwistStore.subscribe((next) => {
      const before = prev;
      prev = next;

      // A new spin starts.
      if (next.status === 'spinning' && next.spinSequence !== before.spinSequence) {
        twistAudio.startRoll();
        return;
      }

      const landed = before.status === 'spinning' && next.status !== 'spinning';
      const toast =
        next.toastResult && next.toastResult.id !== before.toastResult?.id ? next.toastResult : null;

      if (landed) {
        twistAudio.stopRoll();
        if (toast?.tone === 'loss') twistAudio.play('skull');
        else if (next.currentSymbol) twistAudio.play(LANDING[next.currentSymbol]);
        // A win settled by the spin itself (the jackpot bonus): let the gem ring, then the bonus.
        if (toast && toast.tone !== 'loss') twistAudio.play('bonus', BONUS_DELAY_MS);
        return;
      }

      // Cash out (latest or all), which settles without a spin.
      if (toast && toast.tone !== 'loss') twistAudio.chime();
    });

    return () => {
      unsubscribe();
      twistAudio.stopRoll(0);
    };
  }, []);
}
