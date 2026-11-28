import { useEffect, useRef } from 'react';
import { useGameSound, type SoundCue } from '../../core/hooks/useGameSound';
import { getPlatform } from '../../core';
import { useDrillStore, type DrillState } from '../store/drillStore';

function detectCue(prev: DrillState, next: DrillState): SoundCue | null {
  if (prev.status !== 'settled' && next.status === 'settled') {
    if (next.lastResult?.outcome === 'win') {
      return { chirp: Math.max(1, next.lastResult.target) };
    }
    if (next.lastResult?.outcome === 'loss') {
      return { boom: true };
    }
  }
  return null;
}

export function useSound(): void {
  useGameSound(useDrillStore, detectCue);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const motorOscRef = useRef<OscillatorNode | null>(null);
  const motorGainRef = useRef<GainNode | null>(null);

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

  useEffect(() => {
    const unsub = useDrillStore.subscribe(
      (s) => s.status,
      (status) => {
        const { sound } = getPlatform();
        if (!sound.isEnabled()) return;

        const ctx = getAudioCtx();
        if (!ctx) return;
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }

        if (status === 'drilling') {
          // Start mechanical low-frequency drill rumble
          try {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(65, ctx.currentTime);
            osc.frequency.linearRampToValueAtTime(110, ctx.currentTime + 1.2);

            gain.gain.setValueAtTime(0.04, ctx.currentTime);

            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();

            motorOscRef.current = osc;
            motorGainRef.current = gain;
          } catch {
            // Audio context issues handled gracefully
          }
        } else {
          // Stop rumble smoothly
          if (motorOscRef.current && motorGainRef.current && ctx) {
            try {
              motorGainRef.current.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.1);
              motorOscRef.current.stop(ctx.currentTime + 0.12);
            } catch {
              // Ignore
            }
            motorOscRef.current = null;
            motorGainRef.current = null;
          }
        }
      },
    );

    return () => {
      unsub();
      if (motorOscRef.current) {
        try {
          motorOscRef.current.stop();
        } catch {
          // Ignore
        }
      }
    };
  }, []);
}
