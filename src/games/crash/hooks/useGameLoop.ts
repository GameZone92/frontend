import { useEffect, useRef } from 'react';
import { useCrashStore } from '../store/crashStore';
import { multiplierAt } from '../utils/crash';

export function useGameLoop(): void {
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const initial = useCrashStore.getState();
    if (initial.status === 'idle') {
      initial.startCountdown();
    }

    const tickFrame = () => {
      const s = useCrashStore.getState();

      if (s.status === 'countdown') {
        if (s.countdownEndsAt != null && Date.now() >= s.countdownEndsAt) {
          s.startRound();
        }
      } else if (s.status === 'running') {
        if (s.roundStartedAt != null && s.crashPoint != null) {
          const elapsed = (performance.now() - s.roundStartedAt) / 1000;
          const m = multiplierAt(elapsed);
          if (m >= s.crashPoint) {
            s.tick(s.crashPoint);
            s.crash();
          } else {
            s.tick(m);
          }
        }
      }

      rafRef.current = window.requestAnimationFrame(tickFrame);
    };

    rafRef.current = window.requestAnimationFrame(tickFrame);
    return () => {
      if (rafRef.current != null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);
}
