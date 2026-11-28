import { useEffect } from 'react';
import { useGameAuthed } from '../core';
import { MolesFrame } from './components/MolesFrame';
import { useMolesStore } from './store/molesStore';
import './skin.css';

export function MolesContent() {
  const isAuthed = useGameAuthed();
  const hydrate = useMolesStore((s) => s.hydrate);
  const resetSession = useMolesStore((s) => s.resetSession);

  useEffect(() => {
    if (isAuthed) {
      void hydrate();
      return;
    }
    resetSession();
  }, [hydrate, isAuthed, resetSession]);

  return <MolesFrame />;
}

