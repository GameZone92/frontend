import { useEffect } from 'react';
import { FishPrawnCrabFrame } from './components/FishPrawnCrabFrame';
import { useSound } from './hooks/useSound';
import { useFishPrawnCrabStore } from './store/fishPrawnCrabStore';

export function FishPrawnCrabContent() {
  useSound();

  // Rounds run while the board is on screen.
  useEffect(() => {
    const { start, stop } = useFishPrawnCrabStore.getState();
    start();
    return stop;
  }, []);

  return <FishPrawnCrabFrame />;
}
