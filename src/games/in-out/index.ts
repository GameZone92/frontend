import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { InOutThumbnail } from './components/InOutThumbnail';
import { useInOutHistory } from './history';
import { IN_OUT_RULES } from './rules';
import './fair';

const InOutContent = lazy(() =>
  import('./InOutContent').then((m) => ({ default: m.InOutContent })),
);

export const inOutGame: GameDefinition = {
  id: 'in-out',
  name: 'In-Out',
  description: 'Classic card duel — back Inside or Outside to receive the matching rank.',
  tag: 'Cards',
  subtitle: 'Inside or Outside',
  Content: InOutContent,
  rules: IN_OUT_RULES,
  useHistory: useInOutHistory,

  badge: 'new',
  accent: 'cyan',
  accentGradient: 'from-cyan-500/25 via-teal-500/15 to-blue-500/15',
  Thumbnail: InOutThumbnail,
  price: '$4999',
  originalPrice: '$9999',
  isDemo: true,
};
