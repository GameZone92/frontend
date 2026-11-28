import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { DiamondsThumbnail } from './components/DiamondsThumbnail';
import { useDiamondsHistory } from './history';
import { DIAMONDS_RULES } from './rules';
import './fair';

const DiamondsContent = lazy(() =>
  import('./DiamondsContent').then((m) => ({ default: m.DiamondsContent })),
);

export const diamondsGame: GameDefinition = {
  id: 'diamonds',
  name: 'Diamonds',
  description: 'Stake Originals Diamonds: Match colored gems across 5 pedestals for payouts up to 50x.',
  tag: 'Multiplier',
  subtitle: 'Originals & Gems',
  Content: DiamondsContent,
  rules: DIAMONDS_RULES,
  useHistory: useDiamondsHistory,

  badge: 'new',
  featured: true,
  accent: 'cyan',
  accentGradient: 'from-cyan-500/25 via-sky-500/15 to-blue-500/15',
  Thumbnail: DiamondsThumbnail,
  price: '$2999',
  originalPrice: '$5999',
  isDemo: false,
};
