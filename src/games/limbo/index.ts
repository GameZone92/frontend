import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { LimboThumbnail } from './components/LimboThumbnail';
import { useLimboHistory } from './history';
import { LIMBO_RULES } from './rules';
// Registers the game with the provably-fair verifier.
import './fair';

const LimboContent = lazy(() =>
  import('./LimboContent').then((m) => ({ default: m.LimboContent })),
);

const LimboFairResultView = lazy(() =>
  import('./fair/LimboFairResult').then((m) => ({ default: m.LimboFairResultView })),
);

export const limboGame: GameDefinition = {
  id: 'limbo',
  name: 'Limbo',
  description: 'Set a target multiplier — the roll must clear it to win.',
  tag: 'Multiplier',
  subtitle: 'Pick a Target',
  Content: LimboContent,
  rules: LIMBO_RULES,
  useHistory: useLimboHistory,
  FairResultView: LimboFairResultView,

  badge: 'hot',
  featured: true,
  accent: 'purple',
  accentGradient: 'from-accent-purple/25 via-accent-blue/15 to-accent-pink/15',
  Thumbnail: LimboThumbnail,
  price: '$2999',
  originalPrice: '$5999',
};
