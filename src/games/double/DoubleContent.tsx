import { useEffect } from 'react';
import { useGameAuthed } from '../core';
import { DoubleFrame } from './components/DoubleFrame';
import { useDoubleStore } from './store/doubleStore';

export function DoubleContent() {
  const isAuthed = useGameAuthed();
  const hydrate = useDoubleStore((state) => state.hydrate);

  const initMultiplayer = useDoubleStore((state) => state.initMultiplayer);

  useEffect(() => {
    const cleanup = initMultiplayer();
    if (isAuthed) {
      void hydrate();
    }
    return () => {
      cleanup();
    };
  }, [hydrate, initMultiplayer, isAuthed]);

  return <DoubleFrame />;
}
