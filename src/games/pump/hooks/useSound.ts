import { useEffect, useRef } from 'react';
import { getPlatform } from '../../core/platform';
import { usePumpStore } from '../store/pumpStore';

import airBlowSoundUrl from '@/assets/sound/air-blow.mp3';
import balloonPopSoundUrl from '@/assets/sound/balloon-pop.mp3';

class PumpSoundSynthesizer {
  private ctx: AudioContext | null = null;
  private airBlowBuffer: AudioBuffer | null = null;
  private balloonPopBuffer: AudioBuffer | null = null;
  private isAirLoading = false;
  private isPopLoading = false;
  private fallbackAirPool: HTMLAudioElement[] = [];
  private fallbackPopPool: HTMLAudioElement[] = [];

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        for (let i = 0; i < 3; i++) {
          const a = new Audio(airBlowSoundUrl);
          a.preload = 'auto';
          this.fallbackAirPool.push(a);

          const p = new Audio(balloonPopSoundUrl);
          p.preload = 'auto';
          this.fallbackPopPool.push(p);
        }
      } catch {
        // Fallback
      }
    }
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public preload() {
    const ctx = this.getContext();
    if (ctx) {
      if (!this.airBlowBuffer && !this.isAirLoading) {
        void this.loadAirBlowBuffer(ctx);
      }
      if (!this.balloonPopBuffer && !this.isPopLoading) {
        void this.loadBalloonPopBuffer(ctx);
      }
    }
  }

  private async loadAirBlowBuffer(ctx: AudioContext) {
    if (this.airBlowBuffer || this.isAirLoading) return;
    this.isAirLoading = true;
    try {
      const res = await fetch(airBlowSoundUrl);
      const arrayBuf = await res.arrayBuffer();
      this.airBlowBuffer = await ctx.decodeAudioData(arrayBuf);
    } catch {
      // Fallback to HTMLAudioElement if decode fails
    } finally {
      this.isAirLoading = false;
    }
  }

  private async loadBalloonPopBuffer(ctx: AudioContext) {
    if (this.balloonPopBuffer || this.isPopLoading) return;
    this.isPopLoading = true;
    try {
      const res = await fetch(balloonPopSoundUrl);
      const arrayBuf = await res.arrayBuffer();
      this.balloonPopBuffer = await ctx.decodeAudioData(arrayBuf);
    } catch {
      // Fallback to HTMLAudioElement if decode fails
    } finally {
      this.isPopLoading = false;
    }
  }

  /**
   * Air blow sound when balloon blows / inflates (air-blow.mp3)
   */
  playPump(step = 1) {
    const platform = getPlatform();
    if (!platform.sound.isEnabled()) return;

    try {
      const ctx = this.getContext();
      if (ctx) {
        if (!this.airBlowBuffer && !this.isAirLoading) {
          void this.loadAirBlowBuffer(ctx);
        }

        if (this.airBlowBuffer) {
          const source = ctx.createBufferSource();
          source.buffer = this.airBlowBuffer;

          // Subtle pitch increase as balloon fills with air
          const pitch = Math.min(1.18, 1.0 + Math.max(0, step - 1) * 0.015);
          source.playbackRate.setValueAtTime(pitch, ctx.currentTime);

          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.85, ctx.currentTime);

          source.connect(gain);
          gain.connect(ctx.destination);
          source.start(ctx.currentTime);
          return;
        }
      }

      // Fallback HTMLAudioElement
      if (this.fallbackAirPool.length > 0) {
        const audio = this.fallbackAirPool.find((a) => a.paused || a.ended) || this.fallbackAirPool[0];
        audio.currentTime = 0;
        audio.volume = 0.85;
        void audio.play().catch(() => {});
      } else if (typeof window !== 'undefined') {
        const audio = new Audio(airBlowSoundUrl);
        audio.volume = 0.85;
        void audio.play().catch(() => {});
      }
    } catch {
      // Audio fallback
    }
  }

  /**
   * Explicit air blow alias
   */
  playAirBlow(step = 1) {
    this.playPump(step);
  }

  /**
   * Balloon pop burst sound (balloon-pop.mp3)
   */
  playPop() {
    const platform = getPlatform();
    if (!platform.sound.isEnabled()) return;

    try {
      const ctx = this.getContext();
      if (ctx) {
        if (!this.balloonPopBuffer && !this.isPopLoading) {
          void this.loadBalloonPopBuffer(ctx);
        }

        if (this.balloonPopBuffer) {
          const source = ctx.createBufferSource();
          source.buffer = this.balloonPopBuffer;

          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.95, ctx.currentTime);

          source.connect(gain);
          gain.connect(ctx.destination);
          source.start(ctx.currentTime);
          return;
        }
      }

      // Fallback HTMLAudioElement
      if (this.fallbackPopPool.length > 0) {
        const audio = this.fallbackPopPool.find((a) => a.paused || a.ended) || this.fallbackPopPool[0];
        audio.currentTime = 0;
        audio.volume = 0.95;
        void audio.play().catch(() => {});
        return;
      } else if (typeof window !== 'undefined') {
        const audio = new Audio(balloonPopSoundUrl);
        audio.volume = 0.95;
        void audio.play().catch(() => {});
        return;
      }
    } catch {
      // Fallback to synth if audio fails
    }

    // Ultimate fallback synth if audio file cannot be played
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const bufferSize = ctx.sampleRate * 0.35;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.08));
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(3600, now);
      filter.frequency.exponentialRampToValueAtTime(180, now + 0.3);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.65, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);

      noise.start(now);
      noise.stop(now + 0.36);

      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = 'triangle';
      sub.frequency.setValueAtTime(160, now);
      sub.frequency.exponentialRampToValueAtTime(32, now + 0.28);

      subGain.gain.setValueAtTime(0.6, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.29);

      sub.connect(subGain);
      subGain.connect(ctx.destination);

      sub.start(now);
      sub.stop(now + 0.3);
    } catch {
      // Audio fallback
    }
  }

  /**
   * Explicit balloon pop alias
   */
  playBalloonPop() {
    this.playPop();
  }


  /**
   * Triumphant cash out chime: bright rising harmonic chord with shimmer
   */
  playCashOut(multiplier = 1.5) {
    const platform = getPlatform();
    if (!platform.sound.isEnabled()) return;

    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // Major chord notes: C5, E5, G5, C6
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.05);

        const startTime = now + idx * 0.05;
        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.exponentialRampToValueAtTime(0.22, startTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.45);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + 0.46);
      });

      // Trigger host chirp
      platform.sound.chirp(multiplier);
    } catch {
      // Audio fallback
    }
  }

  /**
   * Mechanical button click
   */
  playClick() {
    const platform = getPlatform();
    if (!platform.sound.isEnabled()) return;

    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(200, now + 0.04);

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.045);
    } catch {
      // Audio fallback
    }
  }
}

export const pumpAudio = new PumpSoundSynthesizer();

/**
 * Hook to automatically synchronize sounds with state transitions in pumpStore
 */
export function usePumpSound() {
  const prevStatusRef = useRef<string>('idle');

  useEffect(() => {
    pumpAudio.preload();

    const unlockAudio = () => {
      pumpAudio.preload();
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
    window.addEventListener('pointerdown', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });

    const unsub = usePumpStore.subscribe((state) => {
      const prevStatus = prevStatusRef.current;
      prevStatusRef.current = state.status;


      // Balloon blow action
      if (state.status === 'pumping' && prevStatus !== 'pumping') {
        pumpAudio.playPump(state.currentStep + 1);
      }

      // Pop / burst action
      if (state.status === 'burst' && prevStatus !== 'burst') {
        pumpAudio.playPop();
      }

      // Cashout action
      if (state.status === 'cashed_out' && prevStatus !== 'cashed_out') {
        pumpAudio.playCashOut(state.currentMultiplier);
      }
    });

    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      unsub();
    };
  }, []);
}

