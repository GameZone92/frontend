import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { ParityThumbnail } from './components/ParityThumbnail';
import { useParityHistory } from './history';
import { PARITY_RULES } from './rules';
import './fair';

const ParityContent = lazy(() =>
  import('./ParityContent').then((m) => ({ default: m.ParityContent })),
);

export const parityGame: GameDefinition = {
  id: 'parity',
  name: 'Parity',
  description:
    'Predict the winning digit and colors in fast-paced continuous rounds. Back Green, Violet, or Red, or target exact 9x payouts.',
  tag: 'Originals',
  subtitle: 'Color & Digit Prediction',
  Content: ParityContent,
  rules: PARITY_RULES,
  useHistory: useParityHistory,

  badge: 'hot',
  featured: true,
  accent: 'purple',
  accentGradient: 'from-purple-500/25 via-pink-500/15 to-emerald-500/15',
  Thumbnail: ParityThumbnail,
  price: '$3999',
  originalPrice: '$7999',
  isDemo: true,
};

