import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { BubbleShooterThumbnail } from './components/BubbleShooterThumbnail';
import { useBubbleShooterHistory } from './history';
import { BUBBLE_SHOOTER_RULES } from './rules';
// Registers the game with the provably-fair verifier.
import './fair';

const BubbleShooterContent = lazy(() =>
  import('./BubbleShooterContent').then((m) => ({ default: m.BubbleShooterContent })),
);

export const bubbleShooterGame: GameDefinition = {
  id: 'bubble-shooter',
  name: 'Bubble Shooter',
  description: 'Chop the bubbles with the croc’s axe — every pop pays its multiplier and climbs the wall to the jackpot.',
  tag: 'Climb',
  subtitle: 'Pop the Bubbles',
  Content: BubbleShooterContent,
  rules: BUBBLE_SHOOTER_RULES,
  useHistory: useBubbleShooterHistory,
  accent: 'green',
  accentGradient: 'from-emerald-500/25 via-amber-500/15 to-purple-500/15',
  badge: 'new',
  Thumbnail: BubbleShooterThumbnail,
  price: '$3499',
  originalPrice: '$6999',
  isDemo: true,
};
