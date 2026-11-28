import { useEffect } from 'react';
import { TeenPattiFrame } from './components/TeenPattiFrame';
import { useSound } from './hooks/useSound';
import { useTeenPattiStore } from './store/teenPattiStore';

export function TeenPattiContent() {
  useSound();

  // Rounds run while the table is on screen.
  useEffect(() => {
    const { start, stop } = useTeenPattiStore.getState();
    start();
    return stop;
  }, []);

  return <TeenPattiFrame />;
}
