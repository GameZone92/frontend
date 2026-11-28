import type { GameRules } from '../core/types';

export const BLACKJACK_RULES: GameRules = {
  title: 'Blackjack',
  tagline: 'Get closer to 21 than the dealer without busting.',
  accent: 'green',
  sections: [
    {
      heading: 'How to play',
      bullets: [
        'Place a bet and Deal — you get 2 cards, dealer gets 2 (one hidden).',
        'Card values: 2–10 face value · J / Q / K = 10 · Ace = 1 or 11.',
        'Hit: take another card.',
        'Stand: end your turn, dealer reveals and plays.',
        'Double: double the bet and take exactly one more card.',
        'Dealer hits to 16, stands on 17+ (S17 rule).',
      ],
    },
    {
      heading: 'Payouts',
      payouts: [
        { label: 'Blackjack (21 on first 2 cards)', value: '3:2 · 2.5×' },
        { label: 'Regular win', value: '1:1 · 2×' },
        { label: 'Push', value: '1× · stake returned' },
        { label: 'Bust / loss', value: '0×' },
      ],
      note: 'Hitting 21 mid-hand auto-stands — further hits can only bust.',
    },
  ],
};
