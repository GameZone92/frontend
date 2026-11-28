import type { GameRules } from '../core/types';

export const BACCARAT_RULES: GameRules = {
  title: 'Baccarat',
  tagline: 'Bet Player, Banker or Tie — closest to 9 wins.',
  accent: 'green',
  sections: [
    {
      heading: 'How to play',
      bullets: [
        'Stack chips on any combination of Player / Banker / Tie.',
        'Card points: 2–9 face value · 10 / J / Q / K = 0 · Ace = 1.',
        'Hand total = sum of card points mod 10.',
        'Both hands play themselves out via the Punto Banco third-card rules.',
        'Closest to 9 wins. Same total = Tie (Player and Banker bets push).',
      ],
    },
    {
      heading: 'Payouts',
      payouts: [
        { label: 'Player', value: '1:1 · 2×' },
        { label: 'Banker', value: '1:1 · 1.95× (5% commission)' },
        { label: 'Tie', value: '8:1 · 9×' },
      ],
    },
  ],
};
