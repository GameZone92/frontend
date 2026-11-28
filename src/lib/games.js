// Game catalogue + pure outcome/payout math, shared by the games and the verifier.
import { pickDistinct } from './fair.js';

export const HOUSE_EDGE = 0.01;

export const MINES = {
  tiles: 25,
  // Multiplier after `safe` safe reveals with `mines` mines on the board.
  multiplier(mines, safe) {
    let m = 1 - HOUSE_EDGE;
    for (let i = 0; i < safe; i++) m *= (25 - i) / (25 - mines - i);
    return Math.floor(m * 100) / 100;
  },
  // Mine positions for a round: needs `mines` floats.
  layout(mines, floats) {
    return pickDistinct(25, mines, floats);
  },
};

export const MOLES = {
  holes: 7,
  edge: 0.02,
  maxMultiplier: 10000,
  stepMultiplier(moles) {
    return (1 - this.edge) * (7 / moles);
  },
  multiplier(moles, hits) {
    return Math.min(this.maxMultiplier, Math.floor(this.stepMultiplier(moles) ** hits * 100) / 100);
  },
  // Holes that contain a mole for one step: needs `moles` floats.
  layout(moles, floats) {
    return pickDistinct(7, moles, floats);
  },
};

export const GAMES = [
  {
    slug: 'mines',
    name: 'Mines',
    tagline: 'Find the gems, dodge the mines.',
    description:
      'Hide 1–24 mines on a 5×5 grid. Every gem you uncover raises the multiplier — hit a mine and the round is over. Cash out whenever you like.',
    rtp: '99.00%',
    maxWin: '× 5,148,297',
    category: 'instant',
    accent: '#5be788',
    accent2: '#1d6b43',
    tile: { from: '#f7a58c', to: '#c23a63' },
    howTo: [
      'Set your bet and choose how many mines (1–24) to hide on the 5×5 grid.',
      'Press Bet, then click tiles to reveal them — or use Random Pick.',
      'Each gem multiplies your win; more mines means bigger jumps.',
      'Cash out any time after your first gem. Reveal a mine and the bet is lost.',
    ],
  },
  {
    slug: 'moles',
    name: 'Moles',
    tagline: 'Whack a mole, grow the multiplier.',
    description:
      'Seven holes, up to six moles. Pick a hole and swing — catch a mole and your multiplier climbs, hit an empty hole and the round ends.',
    rtp: '98.00%',
    maxWin: '× 10,000',
    category: 'instant',
    accent: '#f9c230',
    accent2: '#6d523b',
    tile: { from: '#9bd65a', to: '#2c6a33' },
    howTo: [
      'Choose your bet and the number of moles (1 to 6 out of 7 holes).',
      'Press Bet to begin, then pick a hole to whack (or click Random Pick).',
      'Every mole you catch multiplies your win and unlocks Cash Out.',
      'The moles reshuffle after every swing. Striking an empty hole loses the bet.',
    ],
  },
];

export const CATEGORIES = [
  { key: 'all', label: 'All Games' },
  { key: 'instant', label: 'Instant' },
  { key: 'cards', label: 'Cards' },
  { key: 'lottery', label: 'Lottery' },
];

// Shown in the catalogue as locked tiles; not playable yet.
export const COMING_SOON = [
  { slug: 'crash', name: 'Crash', category: 'instant', tile: { from: '#ff9a1f', to: '#f2590d' } },
  { slug: 'dice', name: 'Dice', category: 'instant', tile: { from: '#14b8c4', to: '#0b3557' } },
  { slug: 'wheel', name: 'Wheel', category: 'instant', tile: { from: '#9d4dff', to: '#3c0d94' } },
  { slug: 'hilo', name: 'Hi-Lo', category: 'cards', tile: { from: '#f43f5e', to: '#5b0b25' } },
  { slug: 'blackjack', name: 'Blackjack', category: 'cards', tile: { from: '#10a372', to: '#03362a' } },
  { slug: 'keno', name: 'Keno', category: 'lottery', tile: { from: '#7c3aed', to: '#2a0d63' } },
  { slug: 'bingo', name: 'Bingo', category: 'lottery', tile: { from: '#ec4899', to: '#560a33' } },
];

export const getGame = (slug) => GAMES.find((g) => g.slug === slug);
