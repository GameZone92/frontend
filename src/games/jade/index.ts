import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { JadeThumbnail } from './components/JadeThumbnail';
import { useJadeHistory } from './history';
import { JADE_RULES } from './rules';
// Registers the game with the provably-fair verifier.
import './fair';

const JadeContent = lazy(() =>
  import('./JadeContent').then((module) => ({ default: module.JadeContent })),
);

export const jadeGame: GameDefinition = {
  id: 'jade',
  name: 'Jade',
  description:
    'Cut a rough stone layer by layer — sell the jade before it cracks.',
  tag: 'Climb',
  subtitle: 'Cut the Stone',
  Content: JadeContent,
  rules: JADE_RULES,
  useHistory: useJadeHistory,
  accent: 'green',
  accentGradient: 'from-emerald-500/25 via-green-500/15 to-teal-500/15',
  badge: 'new',
  featured: true,
  Thumbnail: JadeThumbnail,
  price: '$3499',
  originalPrice: '$6999',
  isDemo: true,
};
