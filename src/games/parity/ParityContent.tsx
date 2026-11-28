import { useEffect, useRef } from 'react';
import { ParityFrame } from './components/ParityFrame';
import { useSound } from './hooks/useSound';
import { useParityStore } from './store/parityStore';

export function ParityContent() {
  const { playLock, playRoll, playTick, playWin } = useSound();

  const status = useParityStore((s) => s.status);
  const timeLeft = useParityStore((s) => s.timeLeft);
  const lastResult = useParityStore((s) => s.lastResult);

  const prevStatusRef = useRef(status);
  const prevTimeLeftRef = useRef(timeLeft);

  // Mount/unmount timer management
  useEffect(() => {
    const store = useParityStore.getState();
    store.startTimer();
    return () => {
      store.stopTimer();
    };
  }, []);

  // Audio synchronization
  useEffect(() => {
    const prevStatus = prevStatusRef.current;
    prevStatusRef.current = status;

    if (prevStatus !== 'locked' && status === 'locked') {
      playLock();
    } else if (prevStatus !== 'revealing' && status === 'revealing') {
      playRoll();
    } else if (prevStatus !== 'settled' && status === 'settled') {
      if (lastResult?.kind === 'win') {
        playWin();
      }
    }
  }, [status, lastResult, playLock, playRoll, playWin]);

  useEffect(() => {
    const prevTime = prevTimeLeftRef.current;
    prevTimeLeftRef.current = timeLeft;

    if (status === 'locked' && timeLeft <= 5 && timeLeft > 0 && prevTime !== timeLeft) {
      playTick();
    }
  }, [timeLeft, status, playTick]);

  return <ParityFrame />;
}

