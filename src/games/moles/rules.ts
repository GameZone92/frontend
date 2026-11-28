import type { GameRules } from '../core/types';

export const MOLES_RULES: GameRules = {
  title: 'Moles',
  tagline: 'Whack moles consecutively to build your multiplier, or cash out anytime.',
  accent: 'yellow',
  sections: [
    {
      heading: 'How to play',
      bullets: [
        'Choose your bet amount and the number of moles (1 to 6 out of 7 holes).',
        'Press Bet to begin, then choose a hole to whack (or click Random Pick).',
        'Every mole you whack increases your win multiplier and enables Cash Out.',
        'Cash out anytime to lock in your profit, or risk it for consecutive hits and huge multipliers.',
        'Striking an empty hole ends the round and loses your bet and multiplier.',
      ],
    },
  ],
};
