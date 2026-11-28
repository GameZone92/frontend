import type { GameRules } from '../core/types';

export const IN_OUT_RULES: GameRules = {
  title: 'In-Out',
  tagline: 'Classic card duel — back Inside or Outside to receive the matching rank.',
  accent: 'cyan',
  sections: [
    {
      heading: 'How to Play',
      bullets: [
        'Place your chips on IN, OUT, or any of the exciting side bets.',
        'A single standard 52-card deck is shuffled.',
        'First, an Opening Joker Card is dealt face-up in the centre spotlight.',
        'Cards are then dealt one-by-one alternately to the IN and OUT tracks, starting with IN.',
        'The first side that receives a card matching the rank of the Joker card WINS immediately!',
      ],
    },
    {
      heading: 'Payouts & Multipliers',
      bullets: [
        'IN (Inside): 1.13× multiplier (wins when matching rank lands on IN).',
        'OUT (Outside): 1.43× multiplier (wins when matching rank lands on OUT).',
        'First Card Match: 10.00× (wins if the very first card dealt to IN matches the Joker rank).',
        '1 - 5 Cards Dealt: 3.50× multiplier.',
        '6 - 10 Cards Dealt: 4.50× multiplier.',
        '11 - 15 Cards Dealt: 6.00× multiplier.',
        '16 - 25 Cards Dealt: 5.00× multiplier.',
        '26+ Cards Dealt: 8.00× multiplier.',
        'Joker Color (Red or Black): 1.28× multiplier.',
      ],
    },
    {
      heading: 'Provably Fair & Odds',
      bullets: [
        'The game operates with standard casino odds and ~98% RTP on main bets.',
        'Every round outcome is generated deterministically from seed pairs and verifiable using the fair modal.',
      ],
    },
  ],
};
