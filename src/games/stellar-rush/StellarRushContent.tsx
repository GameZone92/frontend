import { useEffect } from 'react';
import { useGameAuthed } from '../core';
import { StellarRushFrame } from './components/StellarRushFrame';
import { useStellarRushStore } from './store/stellarRushStore';
import './skin.css';

export function StellarRushContent() {
  const isAuthed = useGameAuthed();
  const resetToIdle = useStellarRushStore((s) => s.resetToIdle);

  useEffect(() => {
    if (!isAuthed) {
      resetToIdle();
    }
  }, [isAuthed, resetToIdle]);

  return <StellarRushFrame />;
}

