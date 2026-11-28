import type {
  DifficultyConfig,
  PlanetData,
  PlanetVisualTheme,
  StellarRushDifficulty,
} from '../types';

export const DIFFICULTY_CONFIGS: Record<StellarRushDifficulty, DifficultyConfig> = {
  easy: {
    name: 'Easy',
    tag: 'Calm Orbit',
    color: '#10b981',
    survivalRate: 0.88,
    maxPlanets: 25,
    description: 'Mild space with few wandering meteors. Steady multiplier climb.',
  },
  medium: {
    name: 'Medium',
    tag: 'Asteroid Field',
    color: '#06b6d4',
    survivalRate: 0.77,
    maxPlanets: 25,
    description: 'Standard asteroid density matching the official game. Starts at 1.27x.',
  },
  hard: {
    name: 'Hard',
    tag: 'Meteor Storm',
    color: '#f59e0b',
    survivalRate: 0.66,
    maxPlanets: 20,
    description: 'Dense meteor swarm. High risk, fast reward scaling.',
  },
  extreme: {
    name: 'Extreme',
    tag: 'Supernova',
    color: '#ef4444',
    survivalRate: 0.50,
    maxPlanets: 15,
    description: 'Extreme collision hazard with massive exponential multipliers.',
  },
};

// Medium ladder matches Hash.game / BC.game screenshot exactly: 1.27x, 1.46x, 1.69x...
const MEDIUM_MULTIPLIERS = [
  1.27, 1.46, 1.69, 1.96, 2.28, 2.65, 3.08, 3.58, 4.16, 4.84,
  5.63, 6.55, 7.62, 8.86, 10.31, 12.00, 13.96, 16.24, 18.90, 22.00,
  25.60, 29.80, 34.68, 40.36, 47.00,
];

// Easy ladder matches Hash.game / BC.game screenshot exactly: 1.11x, 1.27x, 1.46x, 1.69x, 1.98x...
const EASY_MULTIPLIERS = [
  1.11, 1.27, 1.46, 1.69, 1.98, 2.32, 2.71, 3.17, 3.71, 4.34,
  5.08, 5.94, 6.95, 8.13, 9.51, 11.13, 13.02, 15.23, 17.82, 20.85,
  24.39, 28.54, 33.39, 39.07, 45.71,
];

const HARD_MULTIPLIERS = [
  1.47, 2.16, 3.18, 4.68, 6.88, 10.11, 14.87, 21.86, 32.13, 47.23,
  69.43, 102.06, 150.03, 220.54, 324.20, 476.57, 700.56, 1029.82, 1513.84, 2225.34,
];

const EXTREME_MULTIPLIERS = [
  1.94, 3.76, 7.30, 14.16, 27.47, 53.29, 103.38, 200.56, 389.08, 754.82,
  1464.35, 2840.84, 5511.23, 10691.79, 20742.07,
];

// Catalog tuned so Easy starts with Cyan cratered moon (1.11x), followed by Red (1.27x), Gold Rings (1.46x)...
const EASY_PLANET_CATALOG: { name: string; theme: PlanetVisualTheme; description: string }[] = [
  { name: 'Luna Cyan', theme: 'cyan_craters', description: 'Cratered pale cyan moon (1.11x)' },
  { name: 'Ares Prime', theme: 'red_craters', description: 'Red cratered volcanic world (1.27x)' },
  { name: 'Cronos VII', theme: 'gold_rings', description: 'Ringed golden gas planet (1.46x)' },
  { name: 'Verdant Outpost', theme: 'emerald_biosphere', description: 'Lush alien emerald biosphere (1.69x)' },
  { name: 'Neptis Swirl', theme: 'cyan_gas', description: 'Cyan swirling ice giant (1.98x)' },
  { name: 'Jovian Eye', theme: 'orange_jupiter', description: 'Striped atmospheric storm giant' },
  { name: 'Zyphos Nebula', theme: 'purple_alien', description: 'Mystic deep violet gas body' },
  { name: 'Pulsar Nine', theme: 'neon_pulsar', description: 'Radiating magnetic beacon' },
  { name: 'Solar Core', theme: 'golden_sol', description: 'Blazing mini star' },
  { name: 'Terra Return', theme: 'earth_home', description: 'Home orbit destination' },
];

// Medium Catalog starts with Red (1.27x), Gold Rings (1.46x), Emerald/Cyan (1.69x)...
const MEDIUM_PLANET_CATALOG: { name: string; theme: PlanetVisualTheme; description: string }[] = [
  { name: 'Ares Prime', theme: 'red_craters', description: 'Red cratered volcanic world (1.27x)' },
  { name: 'Cronos VII', theme: 'gold_rings', description: 'Ringed golden gas planet (1.46x)' },
  { name: 'Verdant Outpost', theme: 'emerald_biosphere', description: 'Lush alien emerald biosphere (1.69x)' },
  { name: 'Jovian Eye', theme: 'orange_jupiter', description: 'Striped atmospheric storm giant' },
  { name: 'Zyphos Nebula', theme: 'purple_alien', description: 'Mystic deep violet gas body' },
  { name: 'Neptis Swirl', theme: 'cyan_gas', description: 'Cyan swirling ice giant' },
  { name: 'Pulsar Nine', theme: 'neon_pulsar', description: 'Radiating magnetic beacon' },
  { name: 'Solar Core', theme: 'golden_sol', description: 'Blazing mini star' },
  { name: 'Terra Return', theme: 'earth_home', description: 'Home orbit destination' },
  { name: 'Luna Cyan', theme: 'cyan_craters', description: 'Cratered pale cyan moon' },
];

export function getMultiplierAt(difficulty: StellarRushDifficulty, step: number): number {
  if (step <= 0) return 1.0;
  let arr = MEDIUM_MULTIPLIERS;
  if (difficulty === 'easy') arr = EASY_MULTIPLIERS;
  else if (difficulty === 'hard') arr = HARD_MULTIPLIERS;
  else if (difficulty === 'extreme') arr = EXTREME_MULTIPLIERS;

  const idx = step - 1;
  if (idx < arr.length) return arr[idx];
  // Exponential extrapolation beyond array length if reached
  const last = arr[arr.length - 1];
  const ratio = arr[arr.length - 1] / arr[arr.length - 2];
  return Math.round(last * Math.pow(ratio, idx - arr.length + 1) * 100) / 100;
}

export function getPlanetsList(difficulty: StellarRushDifficulty): PlanetData[] {
  const max = DIFFICULTY_CONFIGS[difficulty].maxPlanets;
  const catalog = difficulty === 'easy' ? EASY_PLANET_CATALOG : MEDIUM_PLANET_CATALOG;
  const list: PlanetData[] = [];
  for (let s = 1; s <= max; s++) {
    const catalogItem = catalog[(s - 1) % catalog.length];
    list.push({
      step: s,
      name: catalogItem.name,
      multiplier: getMultiplierAt(difficulty, s),
      theme: catalogItem.theme,
      description: catalogItem.description,
    });
  }
  return list;
}

/**
 * Evaluates whether an asteroid crashes into the rocket at this step.
 * Uses survival rate + cryptographic seed roll [0, 1).
 * Returns true if SURVIVED (safe), false if CRASHED (bust).
 */
export function checkStepSurvival(
  roll: number,
  difficulty: StellarRushDifficulty,
  _step: number,
): boolean {
  const rate = DIFFICULTY_CONFIGS[difficulty].survivalRate;
  return roll < rate;
}

