import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { DrillThumbnail } from './components/DrillThumbnail';
import { useDrillHistory } from './history';
import { DRILL_RULES } from './rules';
import './fair';

const DrillContent = lazy(() =>
  import('./DrillContent').then((m) => ({ default: m.DrillContent })),
);

export const drillGame: GameDefinition = {
  id: 'drill',
  name: 'Drill',
  description: 'Pick your drilling machine, set your target multiplier, and bore deep into the earth for payouts up to 2,000,000x.',
  tag: 'Multiplier',
  subtitle: 'Arcade & Burst',
  Content: DrillContent,
  rules: DRILL_RULES,
  useHistory: useDrillHistory,

  badge: 'new',
  featured: true,
  accent: 'green',
  accentGradient: 'from-emerald-500/25 via-teal-500/15 to-emerald-500/15',
  Thumbnail: DrillThumbnail,
  price: '$3499',
  originalPrice: '$6999',
};
