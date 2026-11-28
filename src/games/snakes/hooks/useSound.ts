import { useEffect } from 'react';
import { useGameSound, type SoundCue } from '../../core/hooks/useGameSound';
import { getPlatform } from '../../core';
import { useSnakesStore, type SnakesState } from '../store/snakesStore';

function detectCue(prev: SnakesState, next: SnakesState): SoundCue | null {
  if (prev.status !== 'settled' && next.status === 'settled') {
    if (next.lastResult?.outcome === 'win') {
      return { chirp: Math.max(1, next.lastResult.multiplier) };
    }
    if (next.lastResult?.outcome === 'loss') {
      return { boom: true };
    }
  }
  return null;
}

export function useSound(): void {
  useGameSound(useSnakesStore, detectCue);

  // Additional micro Web-Audio sound effects for stepping & rolling
  useEffect(() => {
    let ctx: AudioContext | null = null;
    const getAudioCtx = () => {
      if (!ctx && typeof window !== 'undefined') {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) ctx = new AudioCtx();
      }
      return ctx;
    };

    const playStepSound = () => {
      try {
        const { sound } = getPlatform();
        if (!sound.isEnabled()) return;
        const c = getAudioCtx();
        if (!c || c.state === 'suspended') return;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, c.currentTime);
        osc.frequency.exponentialRampToValueAtTime(880, c.currentTime + 0.05);
        gain.gain.setValueAtTime(0.08, c.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.05);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start();
        osc.stop(c.currentTime + 0.05);
      } catch {
        // audio might be blocked by browser policy
      }
    };

    const unsub = useSnakesStore.subscribe(
      (s) => s.highlightIndex,
      (idx) => {
        if (idx !== null) {
          playStepSound();
        }
      },
    );

    return () => unsub();
  }, []);
}
