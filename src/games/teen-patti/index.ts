import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { TeenPattiThumbnail } from './components/TeenPattiThumbnail';
import { useTeenPattiHistory } from './history';
import { TEEN_PATTI_RULES } from './rules';
// Registers the game with the provably-fair verifier.
import './fair';

const TeenPattiContent = lazy(() =>
  import('./TeenPattiContent').then((m) => ({ default: m.TeenPattiContent })),
);

export const teenPattiGame: GameDefinition = {
  id: 'teen-patti',
  name: 'Teen Patti',
  description: 'Three cards each to Player A and Player B — back the better hand, or a side bet on the cards.',
  tag: 'Cards',
  subtitle: 'Player A or Player B',
  Content: TeenPattiContent,
  rules: TEEN_PATTI_RULES,
  useHistory: useTeenPattiHistory,

  badge: 'new',
  accent: 'green',
  accentGradient: 'from-emerald-500/25 via-teal-500/15 to-cyan-500/15',
  Thumbnail: TeenPattiThumbnail,
  price: '$4999',
  originalPrice: '$9999',
  isDemo: true,
};
