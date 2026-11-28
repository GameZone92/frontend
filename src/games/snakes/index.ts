import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { SnakesThumbnail } from './components/SnakesThumbnail';
import { useSnakesHistory } from './history';
import { SNAKES_RULES } from './rules';
import './fair';

const SnakesContent = lazy(() =>
  import('./SnakesContent').then((m) => ({ default: m.SnakesContent })),
);

export const snakesGame: GameDefinition = {
  id: 'snakes',
  name: 'Snakes',
  description: 'Roll the 3D dice across 12 circuit tiles, avoid hidden snakes, compound multipliers, and cash out.',
  tag: 'Multiplier',
  subtitle: 'Dice & Hazard',
  Content: SnakesContent,
  rules: SNAKES_RULES,
  useHistory: useSnakesHistory,

  badge: 'new',
  featured: true,
  accent: 'green',
  accentGradient: 'from-emerald-500/25 via-teal-500/15 to-green-500/15',
  Thumbnail: SnakesThumbnail,
  price: '$3499',
  originalPrice: '$6999',
};
