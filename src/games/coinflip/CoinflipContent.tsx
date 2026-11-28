import { useEffect } from 'react';
import { useGameAuthed } from '../core';
import { CoinflipFrame } from './components/CoinflipFrame';
import { useSound } from './hooks/useSound';
import { useCoinflipStore } from './store/coinflipStore';

export function CoinflipContent() {
  useSound();
  const isAuthed = useGameAuthed();
  const hydrate = useCoinflipStore((s) => s.hydrate);
  const reset = useCoinflipStore((s) => s.reset);

  useEffect(() => {
    if (isAuthed) {
      void hydrate();
    } else {
      reset();
    }
  }, [hydrate, isAuthed, reset]);

  return <CoinflipFrame />;
}
