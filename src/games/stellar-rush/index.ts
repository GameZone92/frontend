import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { StellarRushThumbnail } from './components/StellarRushThumbnail';
import { useStellarRushHistory } from './history';
import { STELLAR_RUSH_RULES } from './rules';
import './fair';

const StellarRushContent = lazy(() =>
  import('./StellarRushContent').then((m) => ({ default: m.StellarRushContent })),
);

export const stellarRushGame: GameDefinition = {
  id: 'stellar-rush',
  name: 'Stellar Rush',
  description:
    'Blast through the cosmos with Coco the astronaut! Leap across planets to multiply your stake, dodge high-speed meteor strikes, and cash out before collision.',
  tag: 'Originals',
  subtitle: 'Planetary Crash & Rush',
  Content: StellarRushContent,
  rules: STELLAR_RUSH_RULES,
  useHistory: useStellarRushHistory,

  badge: 'new',
  featured: true,
  accent: 'cyan',
  accentGradient: 'from-cyan-500/25 via-blue-500/15 to-emerald-500/15',
  Thumbnail: StellarRushThumbnail,
  price: '$3999',
  originalPrice: '$7999',
  isDemo: true,
};

