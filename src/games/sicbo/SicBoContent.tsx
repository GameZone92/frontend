import { useEffect } from 'react';
import { SicBoFrame } from './components/SicBoFrame';
import { useSound } from './hooks/useSound';
import { useSicBoStore } from './store/sicboStore';

export function SicBoContent() {
  useSound();

  // Rounds run while the table is on screen.
  useEffect(() => {
    const { start, stop } = useSicBoStore.getState();
    start();
    return stop;
  }, []);

  return <SicBoFrame />;
}
