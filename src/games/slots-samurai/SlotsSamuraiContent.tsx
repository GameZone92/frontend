import { useEffect } from 'react';
import { SlotsSamuraiFrame } from './components/SlotsSamuraiFrame';
import { useSlotsSamuraiSound } from './hooks/useSlotsSamuraiSound';
import { useSlotsSamuraiStore } from './store/slotsSamuraiStore';
import './skin.css';

export function SlotsSamuraiContent() {
  useSlotsSamuraiSound();
  // Settle a spin a reload interrupted and pick up a free-spins round; pause the loops on leaving.
  useEffect(() => {
    const { resume, suspend } = useSlotsSamuraiStore.getState();
    resume();
    return suspend;
  }, []);
  return <SlotsSamuraiFrame />;
}
