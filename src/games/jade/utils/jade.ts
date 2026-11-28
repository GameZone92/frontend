import type { JadeGem } from '../types';

export const JADE_RTP = 0.98;

export const JADE_LEVEL_1_GEMS: JadeGem[] = [
  {
    id: 'stone',
    name: 'Stone',
    multiplier: 0.0,
    chance: 0.44,
    color: '#8c9ba5',
    glowColor: 'rgba(140, 155, 165, 0.2)',
  },
  {
    id: 'garnet',
    name: 'Garnet',
    multiplier: 1.1,
    chance: 0.3,
    color: '#f472b6',
    glowColor: 'rgba(244, 114, 182, 0.5)',
  },
  {
    id: 'amethyst',
    name: 'Amethyst',
    multiplier: 1.5,
    chance: 0.16,
    color: '#c084fc',
    glowColor: 'rgba(192, 132, 252, 0.6)',
  },
  {
    id: 'topaz',
    name: 'Topaz',
    multiplier: 2.0,
    chance: 0.08,
    color: '#fbbf24',
    glowColor: 'rgba(251, 191, 36, 0.65)',
  },
  {
    id: 'jade',
    name: 'Emerald Jade',
    multiplier: 12.0,
    chance: 0.02,
    color: '#34d399',
    glowColor: 'rgba(52, 211, 153, 0.8)',
  },
];

export const GRADE_LABEL: Record<string, string> = {
  stone: 'Stone (0x)',
  garnet: 'Garnet (1.1x)',
  amethyst: 'Amethyst (1.5x)',
  topaz: 'Topaz (2x)',
  jade: 'Emerald Jade (12x)',
  crack: '0x',
  waxy: '1.1x',
  ice: '1.5x',
  glass: '2x',
  imperial: '12x',
};

export function drawGem(random: () => number = Math.random): JadeGem {
  const u = random();
  let acc = 0;
  for (const gem of JADE_LEVEL_1_GEMS) {
    acc += gem.chance;
    if (u <= acc) return gem;
  }
  return JADE_LEVEL_1_GEMS[0];
}

export function gemOf(id: JadeGem['id']): JadeGem {
  return JADE_LEVEL_1_GEMS.find((g) => g.id === id) ?? JADE_LEVEL_1_GEMS[0]!;
}

/** Crystal veins a find lights in the mine (of the nine in `JadeMine`): more for rarer gems. */
export const LIT_VEINS: Record<JadeGem['id'], number> = {
  stone: 0,
  garnet: 3,
  amethyst: 5,
  topaz: 7,
  jade: 9,
};

/** How strongly a find tints the whole cave, 0 to 1. */
export const CAVE_TINT: Record<JadeGem['id'], number> = {
  stone: 0,
  garnet: 0.35,
  amethyst: 0.5,
  topaz: 0.7,
  jade: 1,
};
