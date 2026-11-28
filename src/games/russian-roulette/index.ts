import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { useRussianRouletteHistory } from './history';
import { RUSSIAN_ROULETTE_RULES } from './rules';
// Registers the game with the provably-fair verifier.
import './fair';

const RussianRouletteContent = lazy(() =>
  import('./RussianRouletteContent').then((m) => ({ default: m.RussianRouletteContent })),
);

export const russianRouletteGame: GameDefinition = {
  id: 'bullet',
  name: 'Bullet',
  description: 'Survive your own shots to build the multiplier, then switch and shoot the enemy to win.',
  tag: 'Probability',
  subtitle: 'Fire or Switch',
  Content: RussianRouletteContent,
  rules: RUSSIAN_ROULETTE_RULES,
  useHistory: useRussianRouletteHistory,

  badge: 'new',
  accent: 'red',
  accentGradient: 'from-accent-red/25 via-accent-gold/15 to-accent-purple/15',
  price: '$2999',
  originalPrice: '$5999',
};
