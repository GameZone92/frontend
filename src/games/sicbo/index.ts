import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { SicBoThumbnail } from './components/SicBoThumbnail';
import { useSicBoHistory } from './history';
import { SICBO_RULES } from './rules';
// Registers the game with the provably-fair verifier.
import './fair';

const SicBoContent = lazy(() => import('./SicBoContent').then((m) => ({ default: m.SicBoContent })));

export const sicBoGame: GameDefinition = {
  id: 'sicbo',
  name: 'Sic Bo',
  description:
    'Three dice, one shared table — back small or big, the totals, faces and combinations alongside the other players.',
  tag: 'Dice',
  subtitle: 'Multiplayer dice table',
  Content: SicBoContent,
  rules: SICBO_RULES,
  useHistory: useSicBoHistory,

  badge: 'new',
  accent: 'red',
  accentGradient: 'from-emerald-500/20 via-rose-500/15 to-amber-500/15',
  Thumbnail: SicBoThumbnail,
  price: '$4999',
  originalPrice: '$9999',
  isDemo: true,
};
