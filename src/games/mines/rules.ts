import type { GameRules } from '../core/types';

export const MINES_RULES: GameRules = {
  title: 'Mines',
  tagline: 'Reveal tiles, dodge mines, cash out.',
  accent: 'green',
  sections: [
    {
      heading: 'How to play',
      bullets: [
        'Choose how many mines (1–24) to hide on the 5×5 grid.',
        'Reveal tiles one at a time. Each safe reveal compounds your multiplier.',
        'Hit a mine and the round ends with the bet lost.',
        'Cash out at any time after at least one safe reveal.',
        'Auto-pick reveals N random tiles for you in sequence.',
      ],
    },
    {
      heading: 'Edge',
      bullets: [
        '7.5% house edge. More mines = bigger multipliers but lower survival chance per pick.',
      ],
    },
  ],
};
