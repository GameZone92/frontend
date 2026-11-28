import type { GameRules } from '../core/types';

export const DOUBLE_RULES: GameRules = {
  title: 'Double',
  tagline: 'Pick a colour — the carousel spins and lands on one tile.',
  accent: 'green',
  sections: [
    {
      heading: 'How to play',
      bullets: [
        'Set your bet and pick a colour: Red, Green, or Black.',
        'Click Bet — the 15-tile strip scrolls past the pointer and lands on one tile.',
        'Win if the landed tile matches your picked colour.',
      ],
    },
    {
      heading: 'Tile layout',
      bullets: [
        '15 tiles total: numbers 1–7 are red, 8–14 are black, and a single 0 is green.',
        'Each tile is equally likely to land (1/15 chance).',
      ],
    },
    {
      heading: 'Payouts',
      payouts: [
        { label: 'Red (1–7)', value: '2×' },
        { label: 'Black (8–14)', value: '2×' },
        { label: 'Green (0)', value: '14×' },
      ],
      note: 'House edge ≈ 6.67% on every colour — same as the standard CS:GO Double game.',
    },
  ],
};
