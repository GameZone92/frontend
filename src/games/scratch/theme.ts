import type { GameTheme } from '../core';

export const SCRATCH_THEME: GameTheme = {
  '--g-accent': 'var(--g-success)',
  '--g-scratch-cell': 'var(--g-surface-2)',
  '--g-scratch-foil': 'var(--g-surface-2)',
  '--g-scratch-foil-ink': 'rgba(255, 255, 255, 0.7)',
  '--g-scratch-paper': 'oklch(0.294 0.006 214)',
  '--g-scratch-ink': 'rgba(255, 255, 255, 0.85)',
  '--g-scratch-symbol-shade': '100%',
  '--g-scratch-symbol-filter': 'none',
};


/** Everything a skin can hook into in Scratch Cards (also documented in the README). */
export const SCRATCH_SKIN_HOOKS = {
  slots: [
    'scratch-card: art for the card frame (image URL, element or component), stretched over the whole card (about 400 x 480 px, portrait) under the header and the grid',
    'scratch-foil: art for the foil cover of one panel (square, ~110 x 110 px, drawn `cover`); the `?` stays on top. Use the --g-tex-foil texture instead for a tiled pattern',
    'scratch-symbol-cherry, -lemon, -bell, -star, -gem, -crown, -diamond: symbol art (square, centred, ~44 x 44 px; component assets get data { id }); replaces the drawing in the panel and in the history',
  ],
  tokens: [
    '--g-scratch-foil / -foil-hi / -foil-lo: the metal ramp of the foil (the --g-gloss dial flattens it to --g-scratch-foil)',
    '--g-scratch-foil-ink: colour of the `?` on the foil; --g-tex-foil (+ -size): texture layer over the foil metal',
    '--g-scratch-cell: colour of an unscratched panel (the tile under the foil); --g-scratch-paper: revealed panel colour',
    '--g-scratch-ink: multiplier text on a revealed panel; tray background; --g-scratch-pill: revealed counter background',
    '--g-scratch-symbol-shade: how much of the symbol tone is kept when it is darkened for the paper (default 55%; 100% = untouched tone)',
    '--g-scratch-paper-dim: darkening of a revealed panel (default 0.1, replaces --g-sunk-dim there so the paper stays light)',
    '--g-scratch-symbol-filter: filter applied to symbol art on paper (`none` to show art untouched; default is a light emboss)',
    '--g-accent: card colour (the card is a tinted slab; --g-edge-scale sets its thickness)',
  ],
} as const;
