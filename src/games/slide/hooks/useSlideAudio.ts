import { useRef } from 'react';
import { getPlatform } from '../../core/platform';

/**
 * High-performance Web Audio tick generator for cards sliding past the center needle.
 * Recreates the iconic mechanical friction clicks of Stake Slide.
 */
class SlideAudioSynthesizer {
  private ctx: AudioContext | null = null;

  private init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
  }

  playTick(velocity = 1) {
    try {
      const { sound } = getPlatform();
      if (!sound.isEnabled()) return;

      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      // Pitch shifts slightly with speed: higher pitch when fast, deeper when slow
      const freq = 450 + Math.min(600, velocity * 400);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.025);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.025);
    } catch {
      // AudioContext policy suppression fallback
    }
  }

  playLand(isWin: boolean) {
    try {
      const { sound } = getPlatform();
      if (!sound.isEnabled()) return;

      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }

      const now = this.ctx.currentTime;

      if (isWin) {
        // High-pitched winning chord
        [587.33, 880, 1174.66].forEach((f, idx) => {
          if (!this.ctx) return;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          const time = now + idx * 0.06;

          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, time);

          gain.gain.setValueAtTime(0.12, time);
          gain.gain.exponentialRampToValueAtTime(0.001, time + 0.35);

          osc.connect(gain);
          gain.connect(this.ctx.destination);

          osc.start(time);
          osc.stop(time + 0.35);
        });
      } else {
        // Solid thud
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.12);

        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.12);
      }
    } catch {
      // Fallback
    }
  }
}

export const slideAudio = new SlideAudioSynthesizer();

export function useSlideAudio() {
  const audioRef = useRef(slideAudio);
  return audioRef.current;
}
