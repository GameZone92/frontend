import type { GameRules } from '../core/types';

export const BINGO_RULES: GameRules = {
  title: 'Bingo',
  tagline: 'Classic 5x5 bingo with provably fair 20-ball draws and up to 10,000x line payouts.',
  accent: 'green',
  sections: [
    {
      heading: 'How to play',
      bullets: [
        'Choose how many cards to play: 1, 10, 25 or 50.',
        'Each card is a 5×5 grid of numbers from 1 to 50 with a free space (★) in the centre that is always marked.',
        'Press "New cards" to deal fresh numbers before a round.',
        'Set your bet per card and press "Bet" to start the draw.',
      ],
    },
    {
      heading: 'The draw',
      bullets: [
        'Each round draws 20 balls from the 50-number pool into the tube.',
        'Drawn numbers on your cards are marked as they land.',
        'Turn on Turbo draw (⚡) to draw all 20 balls at once, or leave it off to watch them drop one by one.',
      ],
    },
    {
      heading: 'Payouts',
      bullets: [
        'Complete rows, columns or diagonals on a card to win. Each card pays on its own number of lines.',
        'Winnings across all cards are added together and paid out at the end of the draw.',
      ],
      payouts: [
        { label: '1 line', value: '5x card bet' },
        { label: '2 lines', value: '47x card bet' },
        { label: '3 lines', value: '260x card bet' },
        { label: '4 lines', value: '520x card bet' },
        { label: '5 lines', value: '1,000x card bet' },
        { label: '6+ lines', value: '10,000x card bet' },
      ],
    },
    {
      heading: 'Provable fairness',
      bullets: [
        'Every ball draw is generated from SHA-256 hashes of the server and client seeds.',
        'You can verify the drawn balls of any round from the Verify column in My Bets.',
      ],
    },
  ],
};
