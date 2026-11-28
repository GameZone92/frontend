import { BubbleShooterFrame } from './components/BubbleShooterFrame';
import { useSound } from './hooks/useSound';
import './skin.css';

export function BubbleShooterContent() {
  useSound();
  return <BubbleShooterFrame />;
}
