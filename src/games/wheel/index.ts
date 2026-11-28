import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { WheelThumbnail } from './components/WheelThumbnail';
import { useWheelHistory } from './history';
import { WHEEL_RULES } from './rules';
// Registers the game with the provably-fair verifier.
import './fair';

const WheelContent = lazy(() =>
  import('./WheelContent').then((m) => ({ default: m.WheelContent })),
);

const WheelFairResultView = lazy(() =>
  import('./fair/WheelFairResult').then((m) => ({ default: m.WheelFairResultView })),
);

export const wheelGame: GameDefinition = {
  id: 'wheel',
  name: 'Wheel',
  description: 'Spin the wheel — land on a slice, take the multiplier.',
  tag: 'Spin',
  subtitle: 'Spin the Wheel',
  Content: WheelContent,
  rules: WHEEL_RULES,
  useHistory: useWheelHistory,
  FairResultView: WheelFairResultView,

  badge: 'new',
  featured: true,
  accent: 'gold',
  accentGradient: 'from-accent-gold/25 via-accent-pink/15 to-accent-purple/15',
  Thumbnail: WheelThumbnail,
  price: '$3999',
  originalPrice: '$7999',
};
