import type { GameRules } from '../core/types';

export const DARTS_RULES: GameRules = {
  title: 'Darts',
  tagline: 'Throw a dart; the ring it lands in sets your multiplier.',
  accent: 'red',
  sections: [
    {
      heading: 'How to play',
      bullets: [
        'Choose your bet amount and a difficulty (Easy / Medium / High / Expert).',
        'Press Throw. The dart lands at a random spot on the board.',
        "You're paid your bet times the multiplier of the ring it lands in.",
      ],
    },
    {
      heading: 'The board',
      bullets: [
        'The dart is equally likely to land anywhere on the board, so each zone is drawn exactly as big as its chance of being hit.',
        'The two losing rings circle the bullseye; the yellow, orange and violet multipliers share the coloured outer band.',
        'Easy — 4x bullseye, every zone pays something back.',
        'Medium — 8.5x bullseye, the ring around it returns 0.5x.',
        'High — 50x bullseye, the ring around it pays nothing.',
        'Expert — 150x bullseye on a tiny target, a thin winning band and the biggest losing ring.',
        'Every difficulty returns about 97% on average.',
      ],
    },
  ],
};
