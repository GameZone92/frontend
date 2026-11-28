import type { GameRules } from '../core/types';

export const CRASH_RULES: GameRules = {
  title: 'Crash',
  tagline: 'Cash out before the sphere crashes.',
  accent: 'green',
  sections: [
    {
      heading: 'How to play',
      bullets: [
        'Place your bet during the betting window before the round starts.',
        'A multiplier rises from 1.00× and climbs higher every second.',
        'Cash out at any time to lock in bet × current multiplier.',
        'If the sphere crashes before you cash out, the bet is lost.',
      ],
    },
    {
      heading: 'Edge',
      bullets: [
        '4% house edge. Crash points follow a heavy-tailed distribution — high multipliers are possible but rare.',
      ],
    },
  ],
};
