import type { GameRules } from '../core/types';
import { COLORS, COLOR_LABEL, MAX_MULTIPLIER, MULTIPLIER, beadsOf, chanceOf } from './utils/colorOrbit';

export const COLOR_ORBIT_RULES: GameRules = {
  title: 'Ring of Fortune',
  tagline: 'A ring of forty beads spins past a fixed pointer — back the colors you think it stops on.',
  accent: 'cyan',
  sections: [
    {
      heading: 'How to play',
      bullets: [
        'Enter a stake next to each color you want to back: one color or all four.',
        'Press Bet: your stakes are taken, the ring spins and stops with one bead at the pointer.',
        'The color of that bead pays its multiplier on the stake you put on it; stakes on the other colors are lost. Your stakes stay in place for the next bet.',
      ],
    },
    {
      heading: 'Payouts — your stake back included',
      payouts: COLORS.map((color) => ({
        label: `${COLOR_LABEL[color]} · ${beadsOf(color)} beads (${chanceOf(color)}%)`,
        value: `${MULTIPLIER[color]}×`,
      })),
      note: `Return to player: 96% on every color. Top win: ${MAX_MULTIPLIER}× on Pearl.`,
    },
  ],
};
