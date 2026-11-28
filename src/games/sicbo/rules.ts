import type { GameRules } from '../core/types';
import { BET_MS } from './store/sicboStore';
import { MAX_MULTIPLIER, PAYS } from './utils/sicbo';

const pays = (n: number) => `1:${n}`;

export const SICBO_RULES: GameRules = {
  title: 'Sic Bo',
  tagline: 'Three dice, one table — back the totals, faces and combinations you think will land.',
  accent: 'red',
  sections: [
    {
      heading: 'How to play',
      bullets: [
        `Each round the board opens for ${BET_MS / 1000} seconds. Set an amount, then click a spot to stake it there; click again to add more. Click its chip to take that much back off, or right-click the spot to take all of it back.`,
        'Everyone at the table bets on the same roll. The badge on a spot shows what the other players have on it, and the panel beside the board lists their bets and what they won.',
        'The shaker rolls three dice. Every spot that matches the dice pays, and you can back as many spots as you like.',
      ],
    },
    {
      heading: 'Small, Big, Odd, Even',
      payouts: [
        { label: 'Small: total 4–10', value: pays(PAYS.even) },
        { label: 'Big: total 11–17', value: pays(PAYS.even) },
        { label: 'Odd: odd total', value: pays(PAYS.even) },
        { label: 'Even: even total', value: pays(PAYS.even) },
      ],
      note: 'All four lose on any triple. Return to player: 97.2%.',
    },
    {
      heading: 'Totals',
      payouts: [
        { label: '4 or 17', value: pays(PAYS.total[4]) },
        { label: '5 or 16', value: pays(PAYS.total[5]) },
        { label: '6 or 15', value: pays(PAYS.total[6]) },
        { label: '7 or 14', value: pays(PAYS.total[7]) },
        { label: '8 or 13', value: pays(PAYS.total[8]) },
        { label: '9, 10, 11 or 12', value: pays(PAYS.total[9]) },
      ],
      note: 'A total pays on a triple too. Return to player: 81.0% to 90.3%, by total.',
    },
    {
      heading: 'One face — by how many dice show it',
      payouts: [
        { label: 'One die', value: pays(PAYS.single[1]) },
        { label: 'Two dice', value: pays(PAYS.single[2]) },
        { label: 'Three dice', value: pays(PAYS.single[3]) },
      ],
      note: 'Return to player: 98.0%.',
    },
    {
      heading: 'Doubles, triples and combinations',
      payouts: [
        { label: 'Double: at least two dice show the face', value: pays(PAYS.double) },
        { label: 'Triple: all three dice show the face', value: pays(PAYS.triple) },
        { label: 'Any Triple: all three dice match', value: pays(PAYS.anyTriple) },
        { label: 'Combination: both faces show', value: pays(PAYS.combo) },
      ],
      note: `Return to player: Double 81.5%, Triple 83.8%, Any Triple 86.1%, Combination 83.3%. 1:10 pays 10 for every 1 staked, and your stake comes back too. Top win: ${MAX_MULTIPLIER}× on a Triple.`,
    },
  ],
};
