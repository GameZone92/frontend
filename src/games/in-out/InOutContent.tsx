import { useEffect } from 'react';
import { InOutFrame } from './components/InOutFrame';
import { useSound } from './hooks/useSound';
import { useInOutStore } from './store/inOutStore';

export function InOutContent() {
  useSound();
  const reset = useInOutStore((s) => s.reset);

  useEffect(() => {
    reset();
    return () => {
      reset();
    };
  }, [reset]);

  return <InOutFrame />;
}
