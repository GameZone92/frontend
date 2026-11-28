import type { GameRules } from '../core/types';

export const VIDEOPOKER_RULES: GameRules = {
  title: 'Video Poker',
  tagline: 'Hold the keepers, redraw the rest, get paid by hand.',
  accent: 'green',
  sections: [
    {
      heading: 'How to play',
      bullets: [
        'Place a bet and Deal — five cards land face up.',
        'Tap cards to mark them HOLD; the rest will be replaced.',
        'Tap Draw — discarded cards are replaced from the deck.',
        'Final hand is evaluated against the 9/6 Jacks or Better paytable.',
      ],
    },
    {
      heading: 'Paytable (9/6)',
      payouts: [
        { label: 'Royal Flush', value: '800x' },
        { label: 'Straight Flush', value: '50x' },
        { label: 'Four of a Kind', value: '25x' },
        { label: 'Full House', value: '9x' },
        { label: 'Flush', value: '6x' },
        { label: 'Straight', value: '4x' },
        { label: 'Three of a Kind', value: '3x' },
        { label: 'Two Pair', value: '2x' },
        { label: 'Jacks or Better', value: '1x (push)' },
      ],
    },
  ],
};
