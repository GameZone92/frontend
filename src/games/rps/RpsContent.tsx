import { useEffect } from 'react';
import { useGameAuthed } from '../core';
import { RpsFrame } from './components/RpsFrame';
import { useSound } from './hooks/useSound';
import { useRpsStore } from './store/rpsStore';

export function RpsContent() {
  useSound();
  const isAuthed = useGameAuthed();
  const hydrate = useRpsStore((s) => s.hydrate);
  const reset = useRpsStore((s) => s.reset);

  useEffect(() => {
    if (isAuthed) {
      void hydrate();
      return;
    }
    reset();
  }, [hydrate, isAuthed, reset]);

  return <RpsFrame />;
}
