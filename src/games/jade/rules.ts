import type { GameRules } from '../core/types';

export const JADE_RULES: GameRules = {
  title: 'Jade',
  tagline:
    'Buy a rough stone, cut it layer by layer, and sell it before it cracks.',
  accent: 'green',
  sections: [
    {
      heading: 'How to play',
      bullets: [
        'Choose your bet amount and a difficulty (Easy / Medium / Hard / Expert), then press Bet to buy a rough stone.',
        'Press Cut (or click the stone) to cut into the next layer: skin, rind, body, heart and finally the core.',
        'Each cut reveals the jade in that layer, and its grade multiplies the stone’s value.',
        'Sell after any cut to collect your bet times the stone’s value.',
        'If a cut hits a crack, the stone breaks and the bet is lost. Cutting the core sells the stone automatically.',
      ],
    },
    {
      heading: 'The stone',
      bullets: [
        'A stone starts at 0.97x; each cut multiplies that by the grade it reveals.',
        'Grades from worst to best: Crack (0×), Waxy, Ice, Glass and Imperial. The legend under the stone shows each grade’s multiplier and chance at the selected difficulty.',
        'All five layers are set when you buy the stone; cutting only reveals them. After a sale the layers you did not cut are shown faded.',
      ],
    },
    {
      heading: 'Difficulties',
      payouts: [
        {
          label: 'Easy · 13% crack per cut',
          value: 'Imperial ×3 · Max 235.71x',
        },
        {
          label: 'Medium · 28% crack per cut',
          value: 'Imperial ×4 · Max 993.28x',
        },
        {
          label: 'Hard · 42% crack per cut',
          value: 'Imperial ×6 · Max 7,542.72x',
        },
        {
          label: 'Expert · 57% crack per cut',
          value: 'Imperial ×10 · Max 97,000.00x',
        },
      ],
      note: 'On every difficulty a cut keeps the stone’s average value unchanged, so the return is 97% however many cuts you make before selling.',
    },
  ],
};
