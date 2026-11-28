import { useEffect, useRef } from 'react';
import { RESOLVED_PAUSE_MS, useSlideStore } from '../store/slideStore';

export function useSlideLoop(): void {
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    // If store is idle or not running, kick off countdown immediately
    const initial = useSlideStore.getState();
    if (initial.status === 'idle') {
      initial.startCountdown();
    }

    const tick = () => {
      const s = useSlideStore.getState();

      if (s.status === 'countdown') {
        if (s.countdownEndsAt !== null) {
          const remainingMs = Math.max(0, s.countdownEndsAt - Date.now());
          const remainingSec = Math.round((remainingMs / 1000) * 10) / 10;
          if (remainingSec !== s.countdownSeconds) {
            useSlideStore.setState({ countdownSeconds: remainingSec });
          }

          if (Date.now() >= s.countdownEndsAt) {
            void s.startSlide();
          }
        }
      } else if (s.status === 'resolved') {
        if (s.resolvedAt !== null && Date.now() - s.resolvedAt >= RESOLVED_PAUSE_MS) {
          s.startCountdown();
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);
}
