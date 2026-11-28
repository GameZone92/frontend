import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { PumpThumbnail } from './components/PumpThumbnail';
import { usePumpHistory } from './history';
import { PUMP_RULES } from './rules';
// Registers the game with the provably-fair verifier.
import './fair';

const PumpContent = lazy(() =>
  import('./PumpContent').then((m) => ({ default: m.PumpContent })),
);

const PumpFairResultView = lazy(() =>
  import('./fair/PumpFairResult').then((m) => ({ default: m.PumpFairResultView })),
);

export const pumpGame: GameDefinition = {
  id: 'pump',
  name: 'Pump',
  description:
    'Inflate the 3D glossy balloon step by step, watch the multiplier climb, and cash out before it pops!',
  tag: 'Climb',
  subtitle: 'Balloon & Multiplier',
  Content: PumpContent,
  rules: PUMP_RULES,
  useHistory: usePumpHistory,
  FairResultView: PumpFairResultView,

  badge: 'new',
  featured: true,
  accent: 'red',
  accentGradient: 'from-rose-500/25 via-pink-500/15 to-red-500/15',
  Thumbnail: PumpThumbnail,
  price: '$3499',
  originalPrice: '$6999',
};
