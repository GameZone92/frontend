import type { GameRules } from '../core/types';
import { SLOT_CONFIG } from './engine/config';

const C = SLOT_CONFIG;
const money = (n: number) => `$${n.toFixed(2)}`;
const pays = (id: keyof typeof C.paytable, name: string) => {
  const row = C.paytable[id]!;
  return { label: name, value: `5× ${row[5]} · 4× ${row[4]} · 3× ${row[3]}` };
};

export const SLOTS_SAMURAI_RULES: GameRules = {
  title: 'Slots Samurai',
  tagline: 'A 5-reel, 3-row, 40-line samurai slot with Wilds and Free Spins.',
  accent: 'red',
  sections: [
    {
      heading: 'How to play',
      bullets: [
        `Pick a total bet between ${money(C.bet.min)} and ${money(C.bet.max)} with − / + or the bet selector. All ${C.paylines.length} lines are always played, at bet ÷ ${C.paylines.length} each.`,
        'Press Spin (or Space). The bet is taken, the result is decided at once by the game engine, then the five reels spin and stop left to right.',
        'Press Stop (or click the reels) while they turn to land them quickly — the result does not change. Press Spin during a win to skip its presentation.',
      ],
    },
    {
      heading: 'Line wins',
      bullets: [
        'Three, four or five of a kind pay on a payline when they run from reel 1, left to right, on consecutive reels.',
        'Only the highest win is paid on each line; wins on different lines are added together.',
        'Pays below are multiples of the line bet. The Paytable button shows them in money for your bet, plus every payline.',
      ],
      payouts: [
        pays('WILD', 'Wild'),
        pays('RED_SAMURAI', 'Red Samurai'),
        pays('BLUE_SAMURAI', 'Blue Samurai'),
        pays('KATANA', 'Golden Katana'),
        pays('DRAGON', 'Japanese Dragon'),
        pays('MASK', 'Golden Mask'),
        pays('A', 'A'),
        pays('K', 'K'),
        pays('Q', 'Q'),
        pays('J', 'J'),
        pays('TEN', '10'),
      ],
    },
    {
      heading: 'Wild',
      bullets: [
        'The Wild substitutes for every paying symbol (the five samurai symbols and A, K, Q, J, 10).',
        'It never substitutes for the Scatter.',
        'A line starting with Wilds pays as the first regular symbol after them, or as Wilds in their own right — whichever pays more. Wilds that complete a win glow.',
      ],
    },
    {
      heading: 'Free Spins',
      bullets: [
        `A Scatter on each of reels 2, 3 and 4 (anywhere in view) awards ${C.freeSpins.award} Free Spins at the bet that triggered them.`,
        `Every free-spin win is multiplied by ${C.freeSpins.winMultiplier}, and every reel carries extra Wilds.`,
        `Three Scatters during Free Spins add ${C.freeSpins.retrigger} more, up to ${C.freeSpins.max} spins in one round. Free spins cost nothing and play automatically.`,
        'The round shows its remaining spins and total win, and ends with a summary.',
      ],
    },
    {
      heading: 'Return to player',
      bullets: [
        `Theoretical RTP ${(C.targetRtp * 100).toFixed(2)}%, computed exactly from the reel strips, paytable and Free Spins. Volatility: ${C.volatility}.`,
        'The random number generator is cryptographically strong; every spin is also replayable from your provably-fair seed pair once it is rotated.',
        'A malfunction voids all pays and plays.',
      ],
      note: 'Virtual credits only. Real-money play would require the outcome to be decided by a server-side RNG and payout engine; this browser build never handles real money.',
    },
  ],
};
