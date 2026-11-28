import type { GameTheme } from '../core';

/** Coin Flip frame theme. Override any `--g-*` token here to re-skin the game. */
export const COINFLIP_THEME: GameTheme = {
  '--g-accent': 'var(--g-gold)',
};

/** Everything a skin can hook into in Coin Flip (also documented in the README). */
export const COINFLIP_SKIN_HOOKS = {
  slots: [
    'coin-heads: shared with the streak mini-coins. Square face art (image URL, element or component with data { size }), centred, filling ~82% of the coin; replaces the emblem, rings and HEADS label, the metal rim stays. Draw it upright (top = up).',
    'coin-tails: the same for the tails face.',
    'coinflip-call-heads: icon inside the HEADS call pad, drawn at 16 x 16 px (square, uses currentColor if it is an inline SVG).',
    'coinflip-call-tails: the same for the TAILS pad.',
  ],
  tokens: [
    '--g-coinflip-win: tint over the coin after a correct call (default --g-success)',
    '--g-coinflip-loss: tint over the coin after a bust (default --g-danger)',
    '--g-coinflip-ink: ring and label colour printed on the default coin face',
    '--g-coinflip-emblem: crown / star colour of the default coin face',
    '--g-coinflip-emboss-hi / --g-coinflip-emboss-lo: light and dark edge of the embossed emblem',
    '--g-depth-scale: 0 removes the flip hop and the coin thickness (a plain 2D flip); --g-shadow scales the ground shadow',
  ],
} as const;
