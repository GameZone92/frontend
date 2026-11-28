import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { ColorOrbitThumbnail } from './components/ColorOrbitThumbnail';
import { useColorOrbitHistory } from './history';
import { COLOR_ORBIT_RULES } from './rules';
// Registers the game with the provably-fair verifier.
import './fair';

const ColorOrbitContent = lazy(() =>
  import('./ColorOrbitContent').then((m) => ({ default: m.ColorOrbitContent })),
);

export const colorOrbitGame: GameDefinition = {
  id: 'color-orbit',
  name: 'Ring of Fortune',
  description: 'Choose a color and watch the wheel spin to its winning segment.',
  tag: 'Spin',
  subtitle: 'Choose your colors',
  Content: ColorOrbitContent,
  rules: COLOR_ORBIT_RULES,
  useHistory: useColorOrbitHistory,

  badge: 'new',
  accent: 'cyan',
  accentGradient: 'from-sky-500/25 via-pink-500/15 to-amber-500/15',
  Thumbnail: ColorOrbitThumbnail,
  price: '$3999',
  originalPrice: '$7999',
  isDemo: true,
};
