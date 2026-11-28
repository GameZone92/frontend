import type { GameRules } from '../core/types';

export const SCRATCH_RULES: GameRules = {
  title: 'Scratch Cards',
  tagline: 'Buy a card, scratch nine panels, match three symbols.',
  accent: 'green',
  sections: [
    {
      heading: 'How to play',
      bullets: [
        'Set your card price and Buy card — your bet is locked in.',
        'Tap any of the 9 foil panels to scratch and reveal the symbol beneath.',
        'Reveal all panels (one-by-one, or Reveal all in one tap).',
        "Get 3 or more matching symbols on the card to win that symbol's multiplier.",
        'No three of a kind? The card pays nothing and the bet is lost.',
      ],
    },
    {
      heading: 'Symbol payouts',
      payouts: [
        { label: 'Cherry x 3', value: '1.92x' },
        { label: 'Lemon x 3', value: '3x' },
        { label: 'Bell x 3', value: '5x' },
        { label: 'Star x 3', value: '10x' },
        { label: 'Gem x 3', value: '25x' },
        { label: 'Crown x 3', value: '50x' },
        { label: 'Diamond x 3', value: '250x' },
      ],
      note: 'If two different symbols both match 3+ times the higher multiplier wins.',
    },
    {
      heading: 'Edge',
      bullets: [
        '4% house edge — about 35% of cards pay something, with the rarest symbol carrying the biggest jackpot.',
      ],
    },
  ],
};
