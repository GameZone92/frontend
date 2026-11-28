import type { GameRules } from '../core/types';

export const RPS_RULES: GameRules = {
  title: 'Rock Paper Scissors',
  tagline: "Beat the dealer's hand, double up, cash out.",
  accent: 'green',
  sections: [
    {
      heading: 'How to play',
      bullets: [
        'Set your bet, then pick rock, paper or scissors. Picking a hand places the bet.',
        'Rock beats scissors, scissors beats paper, paper beats rock.',
        'Win: the multiplier goes up and you throw again.',
        'Draw: nothing changes, throw again for free.',
        'Loss: the run ends and the bet is lost.',
        'Cash out any time after your first win.',
      ],
    },
    {
      heading: 'Payouts',
      payouts: [
        { label: '1 win', value: '1.96x' },
        { label: '2 wins', value: '3.92x' },
        { label: '3 wins', value: '7.84x' },
        { label: 'Each further win', value: 'Doubles' },
      ],
      note: 'The run cashes out on its own at 10 wins (1003.52x).',
    },
    {
      heading: 'Edge',
      bullets: [
        '98% return to player. The 2% edge is taken on the first win only.',
      ],
    },
  ],
};
