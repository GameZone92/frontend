import type { GameTheme } from '../core';
import { ROULETTE_ART } from './art/manifest';

/** Russian Roulette frame theme. Override any `--g-*` token here to re-skin the game. */
export const RUSSIAN_ROULETTE_THEME: GameTheme = {
  '--g-accent': 'var(--g-gold)',
  // Matches the edges of the room art, so the scene fades into the stage.
  '--g-stage': '#0d1314',
};

/**
 * Everything a skin can hook into in Russian Roulette (also in the README).
 * Each art piece is a `<GameAsset>` slot whose default is the file of the same
 * name in `assets/images`, and whose last resort is a built-in HTML drawing.
 */
export const RUSSIAN_ROULETTE_SKIN_HOOKS = {
  slots: Object.values(ROULETTE_ART).map(
    (a) => `${a.slot}: ${a.about} File assets/images/${a.file}.*, ratio ${a.ratio.toFixed(3)}${a.frames ? `, ${a.frames} frames` : ''}`,
  ),
  tokens: [
    '--g-stage: colour around the room art (default a near-black slate)',
    '--g-gold: hammer marker, fired-chamber ring and the "Bang" caption',
    'art/layout.ts: position and size of every piece in the scene, and the hole geometry of the cylinder',
  ],
} as const;
