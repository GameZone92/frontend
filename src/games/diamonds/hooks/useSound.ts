import { useEffect, useRef } from 'react';
import { useGameSound, type SoundCue } from '../../core/hooks/useGameSound';
import { getPlatform } from '../../core';
import { useDiamondsStore, type DiamondsState } from '../store/diamondsStore';

function detectCue(prev: DiamondsState, next: DiamondsState): SoundCue | null {
  if (prev.status !== 'settled' && next.status === 'settled') {
    if (next.lastResult && next.lastResult.multiplier >= 2.0) {
      return { chirp: Math.max(1, next.lastResult.multiplier) };
    }
    if (next.lastResult && next.lastResult.multiplier > 0) {
      return { chirp: 1 };
    }
    if (next.lastResult && next.lastResult.multiplier === 0) {
      return { boom: true };
    }
  }
  return null;
}

export function useSound(): void {
  useGameSound(useDiamondsStore, detectCue);

  const audioCtxRef = useRef<AudioContext | null>(null);

  const getAudioCtx = () => {
    if (!audioCtxRef.current && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        audioCtxRef.current = new AudioCtx();
      }
    }
    return audioCtxRef.current;
  };

  // Play crystal chime on individual diamond reveal
  useEffect(() => {
    const unsub = useDiamondsStore.subscribe(
      (s) => s.revealedCount,
      (count) => {
        if (count <= 0) return;
        const { sound } = getPlatform();
        if (!sound.isEnabled()) return;

        const ctx = getAudioCtx();
        if (!ctx) return;
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }

        try {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();

          // Ascending bell/chime frequencies: C5, D5, E5, G5, C6
          const notes = [523.25, 587.33, 659.25, 783.99, 1046.5];
          const freq = notes[count - 1] ?? 600;

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, ctx.currentTime);

          gain.gain.setValueAtTime(0.08, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);

          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.start();
          osc.stop(ctx.currentTime + 0.28);
        } catch {
          // Ignore audio errors
        }
      },
    );

    return () => unsub();
  }, []);
}
