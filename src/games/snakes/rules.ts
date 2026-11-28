import type { GameRules } from '../core/types';
import { SNAKES_HOUSE_EDGE } from './utils/snakes';

export const SNAKES_RULES: GameRules = {
  title: 'Snakes',
  tagline: 'Roll the dice, navigate the 12-tile circuit, avoid hidden snakes, compound multipliers, and cash out.',
  accent: 'green',
  sections: [
    {
      heading: 'How to Play',
      bullets: [
        'Set your bet amount and pick your preferred risk difficulty (Easy, Medium, Hard, Expert, or Master).',
        'Hit Roll to toss two 3D dice. The sum of the dice (2 to 12) dictates how many spaces your token moves forward along the 12-tile board.',
        'If your token lands on a Multiplier tile, your potential payout increases! You can choose to Cash Out your winnings or Roll Again.',
        'If your token lands on a hidden Snake tile, you are bitten and the round ends with a loss.',
        'Survive all 5 rolls in a single round to achieve the ultimate victory payout!',
      ],
    },
    {
      heading: 'Difficulty & Snake Density',
      bullets: [
        'Easy: 1 Snake hidden on the board, 11 safe tiles (~1.10x to 2.00x).',
        'Medium: 3 Snakes hidden on the board, 9 safe tiles (~1.30x to 4.00x).',
        'Hard: 5 Snakes hidden on the board, 7 safe tiles (~1.80x to 7.50x).',
        'Expert: 7 Snakes hidden on the board, 5 safe tiles (~3.80x to 15.00x).',
        'Master: 9 Snakes hidden on the board, 3 safe tiles (~18.00x to 50.00x).',
      ],
    },
    {
      heading: 'Return to Player',
      bullets: [
        `Theoretical Return to Player (RTP) is ${((1 - SNAKES_HOUSE_EDGE) * 100).toFixed(2)}% (${(SNAKES_HOUSE_EDGE * 100).toFixed(2)}% House Edge).`,
        'Outcomes and dice rolls are cryptographically determined using the Provably Fair SHA-256 algorithm.',
      ],
      note: 'You can verify each roll using the provably fair seed hashes in your round history.',
    },
  ],
};
