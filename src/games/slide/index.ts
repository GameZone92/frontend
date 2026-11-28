import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { SlideThumbnail } from './components/SlideThumbnail';
import { useSlideHistory } from './history';
import { SLIDE_RULES } from './rules';
import './fair';

const SlideContent = lazy(() =>
  import('./SlideContent').then((m) => ({ default: m.SlideContent })),
);

const SlideFairResultView = lazy(() =>
  import('./fair/SlideFairResult').then((m) => ({
    default: m.SlideFairResultView,
  })),
);

export const slideGame: GameDefinition = {
  id: 'slide',
  name: 'Slide',
  description: 'Pick a target multiplier — the carousel must clear it to win.',
  tag: 'Multiplier',
  subtitle: 'Slide & Win',
  Content: SlideContent,
  rules: SLIDE_RULES,
  useHistory: useSlideHistory,
  FairResultView: SlideFairResultView,

  badge: 'hot',
  featured: true,
  accent: 'green',
  accentGradient: 'from-accent-emerald/25 via-accent-cyan/15 to-accent-blue/15',
  Thumbnail: SlideThumbnail,
  price: '$3499',
  originalPrice: '$6999',
  isDemo: true,
};
