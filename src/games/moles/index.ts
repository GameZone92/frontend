import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { MOLES_RULES } from './rules';
import { useMolesHistory } from './history';
import { MolesThumbnail } from './components/MolesThumbnail';
// Registers the game with the provably-fair verifier
import './fair';

const MolesContent = lazy(() =>
  import('./MolesContent').then((module) => ({ default: module.MolesContent })),
);

const MolesFairResultView = lazy(() =>
  import('./fair/MolesFairResult').then((module) => ({ default: module.MolesFairResultView })),
);

export const molesGame: GameDefinition = {
  id: 'moles',
  name: 'Moles',
  description: 'Pick a hole and catch a mole to win.',
  tag: 'Instant',
  subtitle: 'Catch a Mole',
  Content: MolesContent,
  rules: MOLES_RULES,
  useHistory: useMolesHistory,
  FairResultView: MolesFairResultView,
  accent: 'yellow',
  accentGradient: 'from-amber-500/25 via-yellow-500/15 to-amber-500/15',
  badge: 'new',
  featured: true,
  Thumbnail: MolesThumbnail,
  price: '$3499',
  originalPrice: '$6999',
};
