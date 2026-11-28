import { useEffect, useRef, useState } from 'react';

/** Counts a money value up from 0 each time `key` changes (ease-out). */
export function useCountUp(value: number, key: string | null, duration = 900): number {
  const [shown, setShown] = useState(value);
  const last = useRef<string | null>(null);
  useEffect(() => {
    if (key === null || key === last.current) {
      const id = requestAnimationFrame(() => setShown(value));
      return () => cancelAnimationFrame(id);
    }
    last.current = key;
    const start = performance.now();
    let raf = 0;
    const tick = () => {
      const p = Math.min(1, (performance.now() - start) / duration);
      setShown(value * (1 - (1 - p) ** 3));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, key, duration]);
  return shown;
}
