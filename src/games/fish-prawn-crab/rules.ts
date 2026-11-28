import type { GameRules } from '../core/types';
import { BET_MS } from './store/fishPrawnCrabStore';
import { MAX_MULTIPLIER, PAYS } from './utils/fishPrawnCrab';

const pays = (n: number) => `1:${n}`;

export const FISH_PRAWN_CRAB_RULES: GameRules = {
  title: 'Fish Prawn Crab',
  tagline: 'Three dice, six symbols — back what you think will land.',
  accent: 'green',
  sections: [
    {
      heading: 'How to play',
      bullets: [
        `Each round the board opens for ${BET_MS / 1000} seconds. Set an amount, then click a spot to stake it there; click again to add more. Click its chip to take that much back off, or right-click the spot to take all of it back.`,
        'Three dice roll. Each die shows one of six symbols: Fish and Rooster are red, Crab and Prawn are green, Gourd and Deer are blue.',
        'Every spot that matches the dice pays, and you can back as many spots as you like.',
      ],
    },
    {
      heading: 'One symbol — by how many dice show it',
      payouts: [
        { label: 'One die', value: pays(PAYS.single[1]) },
        { label: 'Two dice', value: pays(PAYS.single[2]) },
        { label: 'Three dice', value: pays(PAYS.single[3]) },
      ],
      note: 'Return to player: 98.0%.',
    },
    {
      heading: 'Symbols',
      payouts: [
        { label: 'Pair: at least two dice show the symbol', value: pays(PAYS.pair) },
        { label: 'Triple: all three dice show the symbol', value: pays(PAYS.triple) },
        { label: 'Any Triple: all three dice show the same symbol', value: pays(PAYS.anyTriple) },
        { label: 'Combination: both symbols show', value: pays(PAYS.combo) },
      ],
      note: 'Return to player: Pair 81.5%, Triple 83.8%, Any Triple 86.1%, Combination 83.3%.',
    },
    {
      heading: 'Colors — exactly that many dice',
      payouts: [
        { label: 'One of a color', value: pays(PAYS.color[1]) },
        { label: 'Two of a color', value: pays(PAYS.color[2]) },
        { label: 'Three of a color', value: pays(PAYS.color[3]) },
        { label: 'Any Color: all three dice show the same color', value: pays(PAYS.anyColor) },
      ],
      note: `Return to player: 88.9% on every color bet. 1:10 pays 10 for every 1 staked, and your stake comes back too. Top win: ${MAX_MULTIPLIER}× on a Triple.`,
    },
  ],
};
