import { useEffect } from 'react';
import { HashDiceFrame } from './components/HashDiceFrame';
import { useSound } from './hooks/useSound';
import { useHashDiceStore } from './store/hashDiceStore';

export function HashDiceContent() {
  useSound();
  const reset = useHashDiceStore((s) => s.reset);

  useEffect(() => {
    reset();
  }, [reset]);

  return <HashDiceFrame />;
}

