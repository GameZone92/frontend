import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { BarsThumbnail } from './components/BarsThumbnail';
import { useBarsHistory } from './history';
import { BARS_RULES } from './rules';
import './fair';

const BarsContent = lazy(() =>
  import('./BarsContent').then((m) => ({ default: m.BarsContent })),
);

const BarsFairResultView = lazy(() =>
  import('./fair/BarsFairResult').then((m) => ({ default: m.BarsFairResultView })),
);

export const barsGame: GameDefinition = {
  id: 'bars',
  name: 'Bars',
  description:
    'Pick up to 5 gold bullion bars across a 5×6 grid of 30 bars, uncover hidden multipliers, and win up to 3,000x your wager.',
  tag: 'Arcade',
  subtitle: 'Pick & Reveal',
  Content: BarsContent,
  rules: BARS_RULES,
  useHistory: useBarsHistory,
  FairResultView: BarsFairResultView,

  badge: 'new',
  featured: true,
  accent: 'gold',
  accentGradient: 'from-amber-500/25 via-yellow-500/15 to-amber-500/15',
  Thumbnail: BarsThumbnail,
  price: '$3499',
  originalPrice: '$6999',
  isDemo: false,
};
