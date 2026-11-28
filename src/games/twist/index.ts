import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { TwistThumbnail } from './components/TwistThumbnail';
import { useTwistHistory } from './history';
import { TWIST_RULES } from './rules';
import './fair';

const TwistContent = lazy(() =>
  import('./TwistContent').then((m) => ({ default: m.TwistContent })),
);

export const twistGame: GameDefinition = {
  id: 'twist',
  name: 'Twist',
  description:
    'Spin the gemstone wheel to progress through Emerald, Amber, and Amethyst rings. Cash out latest spins or secure all accumulated multipliers!',
  tag: 'Arcade',
  subtitle: 'Gems & Multipliers',
  Content: TwistContent,
  rules: TWIST_RULES,
  useHistory: useTwistHistory,

  badge: 'hot',
  featured: true,
  accent: 'cyan',
  accentGradient: 'from-cyan-500/25 via-emerald-500/15 to-rose-500/15',
  Thumbnail: TwistThumbnail,
  price: '$3499',
  originalPrice: '$6999',
  isDemo: false,
};

