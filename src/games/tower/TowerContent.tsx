import { useEffect } from 'react';
import { useGameAuthed } from '../core';
import { TowerFrame } from './components/TowerFrame';
import { useTowerStore } from './store/towerStore';
import { useSound } from './hooks/useSound';

export function TowerContent() {
  useSound();

  const isAuthed = useGameAuthed();
  const hydrate = useTowerStore((s) => s.hydrate);
  const resetSession = useTowerStore((s) => s.resetSession);

  useEffect(() => {
    if (isAuthed) {
      void hydrate();
      return;
    }
    resetSession();
  }, [hydrate, isAuthed, resetSession]);
  return <TowerFrame />;
}
