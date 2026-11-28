import type { GameRules } from '../core/types';

export const WHEEL_RULES: GameRules = {
  title: 'Wheel',
  tagline: 'Spin a wheel of multipliers.',
  accent: 'green',
  sections: [
    {
      heading: 'How to play',
      bullets: [
        'Choose risk (Low / Medium / High) and a segment count from 10 to 50.',
        'Spin the wheel. One segment is picked uniformly at random.',
        "The segment's multiplier is your payout.",
      ],
    },
    {
      heading: 'Risk profiles',
      bullets: [
        'Low — 80% of segments pay 1.2x, 20% pay 0x.',
        'Medium — repeating pattern of 0x / 1.5x / 2x / 3x.',
        'High — one mega-jackpot (segments x 0.96x), the rest pay 0x.',
      ],
    },
  ],
};
