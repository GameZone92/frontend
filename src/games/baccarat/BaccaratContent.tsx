import { BaccaratFrame } from './components/BaccaratFrame';
import { useSound } from './hooks/useSound';

export function BaccaratContent() {
  useSound();

  return <BaccaratFrame />;
}
