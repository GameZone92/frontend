import { useEffect, useRef } from 'react';
import { getPlatform } from '../../core/platform';
import { useChickenStore } from '../store/chickenStore';

import jumpSound from '../assets/sounds/chicken-jump.mp3';
import hitSound from '../assets/sounds/chicken-hit.mp3';
import honkSound from '../assets/sounds/car-honk.mp3';
import winSound from '../assets/sounds/chicken-win.mp3';
import trafficSound from '../assets/sounds/traffic-ambience.mp3';

class ChickenSoundPlayer {
  private jumpAudio: HTMLAudioElement | null = null;
  private hitAudio: HTMLAudioElement | null = null;
  private honkAudio: HTMLAudioElement | null = null;
  private winAudio: HTMLAudioElement | null = null;
  private trafficAudio: HTMLAudioElement | null = null;
  private unlocked = false;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        this.jumpAudio = new Audio(jumpSound);
        this.hitAudio = new Audio(hitSound);
        this.honkAudio = new Audio(honkSound);
        this.winAudio = new Audio(winSound);
        this.trafficAudio = new Audio(trafficSound);

        this.jumpAudio.preload = 'auto';
        this.hitAudio.preload = 'auto';
        this.honkAudio.preload = 'auto';
        this.winAudio.preload = 'auto';
        this.trafficAudio.preload = 'auto';
        this.trafficAudio.loop = true;
      } catch {
        // Fallback for restricted environments
      }
    }
  }

  public unlock() {
    if (this.unlocked) return;
    this.unlocked = true;

    // To unlock audio elements in modern browsers without autoplay issues,
    // play briefly at volume 0 during user gesture and immediately reset.
    [this.jumpAudio, this.hitAudio, this.honkAudio, this.winAudio, this.trafficAudio].forEach(
      (audio) => {
        if (!audio) return;
        const targetVol = audio === this.trafficAudio ? 0.14 : 0.65;
        audio.volume = 0;
        audio
          .play()
          .then(() => {
            if (audio !== this.trafficAudio) {
              audio.pause();
              audio.currentTime = 0;
            }
            audio.volume = targetVol;
          })
          .catch(() => {
            audio.volume = targetVol;
          });
      },
    );
  }

  public playJump() {
    const platform = getPlatform();
    if (!platform.sound.isEnabled()) return;
    try {
      if (this.jumpAudio) {
        this.jumpAudio.currentTime = 0;
        this.jumpAudio.volume = 0.6;
        void this.jumpAudio.play().catch(() => {
          const fresh = new Audio(jumpSound);
          fresh.volume = 0.6;
          void fresh.play().catch(() => {});
        });
      }
    } catch {
      // Ignored
    }
  }

  public playHit() {
    const platform = getPlatform();
    if (!platform.sound.isEnabled()) return;
    try {
      if (this.hitAudio) {
        this.hitAudio.currentTime = 0;
        this.hitAudio.volume = 0.9;
        void this.hitAudio.play().catch(() => {
          const fresh = new Audio(hitSound);
          fresh.volume = 0.9;
          void fresh.play().catch(() => {});
        });
      }
    } catch {
      // Ignored
    }
  }

  public playHonk() {
    const platform = getPlatform();
    if (!platform.sound.isEnabled()) return;
    try {
      // Create new instance or reuse honkAudio so repeated honks never get cut off
      const freshHonk = new Audio(honkSound);
      freshHonk.volume = 0.65;
      void freshHonk.play().catch(() => {
        if (this.honkAudio) {
          this.honkAudio.currentTime = 0;
          this.honkAudio.volume = 0.65;
          void this.honkAudio.play().catch(() => {});
        }
      });
    } catch {
      // Ignored
    }
  }

  public playWin() {
    const platform = getPlatform();
    if (!platform.sound.isEnabled()) return;
    try {
      if (this.winAudio) {
        this.winAudio.currentTime = 0;
        this.winAudio.volume = 0.85;
        void this.winAudio.play().catch(() => {
          const fresh = new Audio(winSound);
          fresh.volume = 0.85;
          void fresh.play().catch(() => {});
        });
      }
    } catch {
      // Ignored
    }
  }

  public updateAmbience(enabled: boolean) {
    if (!this.trafficAudio) return;
    if (enabled) {
      this.trafficAudio.volume = 0.14;
      void this.trafficAudio.play().catch(() => {});
    } else {
      this.trafficAudio.pause();
    }
  }

  public stopAll() {
    [this.jumpAudio, this.hitAudio, this.honkAudio, this.winAudio, this.trafficAudio].forEach(
      (audio) => {
        if (!audio) return;
        audio.pause();
        audio.currentTime = 0;
      },
    );
  }
}

export const chickenAudio = new ChickenSoundPlayer();

export function useSound() {
  const prevLaneRef = useRef<number>(-1);
  const prevStatusRef = useRef<string>('idle');
  const honkTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handleGesture = () => {
      chickenAudio.unlock();
      const platform = getPlatform();
      chickenAudio.updateAmbience(platform.sound.isEnabled());
    };

    window.addEventListener('pointerdown', handleGesture, { capture: true });
    window.addEventListener('keydown', handleGesture, { capture: true });

    // Schedule car honks every few seconds
    let firstHonk = true;
    const scheduleHonk = () => {
      const wait = firstHonk ? 1800 + Math.random() * 1200 : 3500 + Math.random() * 3500;
      firstHonk = false;
      honkTimerRef.current = setTimeout(() => {
        if (typeof document !== 'undefined' && !document.hidden) {
          chickenAudio.playHonk();
        }
        scheduleHonk();
      }, wait);
    };
    scheduleHonk();

    const unsub = useChickenStore.subscribe((state) => {
      const prevLane = prevLaneRef.current;
      const prevStatus = prevStatusRef.current;

      prevLaneRef.current = state.currentLane;
      prevStatusRef.current = state.status;

      // Chicken hop sound
      if (state.status === 'playing' && state.currentLane > prevLane && prevLane >= -1) {
        chickenAudio.playJump();
      }

      // Bust / crash sound + instant honk
      if (state.status === 'busted' && prevStatus !== 'busted') {
        chickenAudio.playHit();
        chickenAudio.playHonk();
        setTimeout(() => chickenAudio.playHonk(), 320);
      }

      // Win / cashout sound
      if (state.status === 'cashed_out' && prevStatus !== 'cashed_out') {
        chickenAudio.playWin();
      }
    });

    return () => {
      if (honkTimerRef.current) clearTimeout(honkTimerRef.current);
      window.removeEventListener('pointerdown', handleGesture, { capture: true });
      window.removeEventListener('keydown', handleGesture, { capture: true });
      unsub();
      chickenAudio.stopAll();
    };
  }, []);
}
