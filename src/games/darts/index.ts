import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { DartsThumbnail } from './components/DartsThumbnail';
import { useDartsHistory } from './history';
import { DARTS_RULES } from './rules';
// Registers the game with the provably-fair verifier.
import './fair';

const DartsContent = lazy(() =>
  import('./DartsContent').then((module) => ({ default: module.DartsContent })),
);

export const dartsGame: GameDefinition = {
  id: 'darts',
  name: 'Darts',
  description: 'Throw a dart — the ring it lands in sets your multiplier.',
  tag: 'Instant',
  subtitle: 'Hit the Bullseye',
  Content: DartsContent,
  rules: DARTS_RULES,
  useHistory: useDartsHistory,
  accent: 'red',
  accentGradient: 'from-rose-500/25 via-red-500/15 to-amber-500/15',
  badge: 'new',
  featured: true,
  Thumbnail: DartsThumbnail,
  price: '$2999',
  originalPrice: '$5999',
};
