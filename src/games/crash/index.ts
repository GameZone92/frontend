import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { CrashThumbnail } from './components/CrashThumbnail';
import { useCrashHistory } from './history';
import { CRASH_RULES } from './rules';
// Registers the game with the provably-fair verifier.
import './fair';

const CrashContent = lazy(() =>
  import('./CrashContent').then((m) => ({ default: m.CrashContent })),
);

export const crashGame: GameDefinition = {
  id: 'crash',
  name: 'Crash',
  description: 'Watch the multiplier climb — cash out before it busts.',
  tag: 'Multiplier',
  subtitle: 'Live Multiplier Game',
  Content: CrashContent,
  rules: CRASH_RULES,
  useHistory: useCrashHistory,

  badge: 'popular',
  featured: true,
  accent: 'green',
  accentGradient: 'from-accent-green/25 via-accent-cyan/15 to-accent-purple/15',
  Thumbnail: CrashThumbnail,
  price: '$4999',
  originalPrice: '$9999',
  isDemo: true,
};
