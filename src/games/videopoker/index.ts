import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { VideopokerThumbnail } from './components/VideopokerThumbnail';
import { useVideopokerHistory } from './history';
import { VIDEOPOKER_RULES } from './rules';
// Registers the game with the provably-fair verifier.
import './fair';

const VideopokerContent = lazy(() =>
  import('./VideopokerContent').then((m) => ({ default: m.VideopokerContent })),
);

const VideopokerFairResultView = lazy(() =>
  import('./fair/VideopokerFairResult').then((m) => ({ default: m.VideopokerFairResultView })),
);

export const videopokerGame: GameDefinition = {
  id: 'videopoker',
  name: 'Video Poker',
  description:
    'Five cards dealt — hold the keepers, redraw the rest. Paid by final hand.',
  tag: 'Strategy',
  subtitle: 'Jacks or Better',
  Content: VideopokerContent,
  rules: VIDEOPOKER_RULES,
  useHistory: useVideopokerHistory,
  FairResultView: VideopokerFairResultView,

  badge: 'new',
  accent: 'cyan',
  accentGradient: 'from-accent-cyan/25 via-accent-blue/15 to-accent-purple/15',
  Thumbnail: VideopokerThumbnail,
  price: '$4999',
  originalPrice: '$9999',
};
