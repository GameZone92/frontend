import type { GameDefinition } from '@games/types';

/**
 * Landing-page content. Games themselves come from `@games/installedGames`;
 * this module adds the catalogue filter category and cover-art slug keyed by
 * game id, plus the page copy.
 */

export const CATEGORIES = ['All games', 'Instant', 'Cards', 'Lottery'] as const;
export type Category = (typeof CATEGORIES)[number];

interface CatalogMeta {
  /** Key used by `GameArt` to pick the cover artwork. */
  slug: string;
  category: Exclude<Category, 'All games'>;
}

const META: Record<string, CatalogMeta> = {
  crash: { slug: 'crash', category: 'Instant' },
  mines: { slug: 'mines', category: 'Instant' },
  dice: { slug: 'dice', category: 'Instant' },
  limbo: { slug: 'limbo', category: 'Instant' },
  wheel: { slug: 'wheel', category: 'Instant' },
  hilo: { slug: 'hilo', category: 'Cards' },
  tower: { slug: 'tower', category: 'Instant' },
  'dragon-tower': { slug: 'dragon-tower', category: 'Instant' },
  keno: { slug: 'keno', category: 'Lottery' },
  coinflip: { slug: 'coin', category: 'Instant' },
  videopoker: { slug: 'poker', category: 'Cards' },
  blackjack: { slug: 'blackjack', category: 'Cards' },
  baccarat: { slug: 'baccarat', category: 'Cards' },
  scratch: { slug: 'scratch', category: 'Lottery' },
  double: { slug: 'double', category: 'Instant' },
  plinko: { slug: 'plinko', category: 'Instant' },
  hashdice: { slug: 'hashdice', category: 'Instant' },
  bingo: { slug: 'bingo', category: 'Lottery' },
  snakes: { slug: 'snakes', category: 'Instant' },
  pump: { slug: 'pump', category: 'Instant' },
  chicken: { slug: 'chicken', category: 'Instant' },
  rps: { slug: 'rps', category: 'Instant' },
  moles: { slug: 'moles', category: 'Instant' },
  drill: { slug: 'drill', category: 'Instant' },
  diamonds: { slug: 'diamonds', category: 'Instant' },
  bullet: { slug: 'bullet', category: 'Instant' },
  darts: { slug: 'darts', category: 'Instant' },
  jade: { slug: 'jade', category: 'Instant' },
  bars: { slug: 'bars', category: 'Instant' },
  'teen-patti': { slug: 'teen-patti', category: 'Cards' },
  'color-dice': { slug: 'color-dice', category: 'Instant' },
  'color-orbit': { slug: 'ring-of-fortune', category: 'Instant' },
  'fish-prawn-crab': { slug: 'fish-prawn-crab', category: 'Instant' },
  sicbo: { slug: 'sicbo', category: 'Instant' },
  twist: { slug: 'twist', category: 'Instant' },
  tarot: { slug: 'tarot', category: 'Cards' },
  'stellar-rush': { slug: 'stellar-rush', category: 'Instant' },
  'bubble-shooter': { slug: 'bubble-shooter', category: 'Instant' },
  parity: { slug: 'parity', category: 'Lottery' },
  'slots-samurai': { slug: 'slots-samurai', category: 'Instant' },
  slide: { slug: 'slide', category: 'Instant' },
  'in-out': { slug: 'in-out', category: 'Cards' },
};

/**
 * Cover background per art slug, mirroring the `.art-*` rules in index.css
 * (slugs without a rule, e.g. crash and hilo, fall back to green like `.game-art`).
 */
const ART_COLOR: Record<string, string> = {
  bars: '#ca8a04',
  twist: 'var(--art-purple)',
  'stellar-rush': 'var(--art-cyan)',
  mines: 'var(--art-red)',
  baccarat: 'var(--art-red)',
  double: 'var(--art-red)',
  pump: 'var(--art-red)',
  rps: 'var(--art-purple)',
  dice: 'var(--art-blue)',
  keno: 'var(--art-blue)',
  'hashdice': 'var(--art-blue)',
  poker: 'var(--art-blue)',
  chicken: 'var(--art-blue)',
  drill: 'var(--art-green)',
  diamonds: 'var(--art-blue)',
  bullet: 'var(--art-red)',
  limbo: 'var(--art-purple)',
  scratch: 'var(--art-purple)',
  plinko: 'var(--art-purple)',
  wheel: 'var(--art-yellow)',
  coin: 'var(--art-yellow)',
  tower: 'var(--art-orange)',
  'dragon-tower': 'var(--art-orange)',
  blackjack: 'var(--art-green)',
  bingo: 'var(--art-green)',
  snakes: 'var(--art-green)',
  moles: 'var(--art-yellow)',
  darts: 'var(--art-red)',
  jade: 'var(--art-green)',
  tarot: 'var(--art-purple)',
  'bubble-shooter': 'var(--art-green)',
  parity: 'var(--art-purple)',
  'slots-samurai': 'var(--art-red)',
  slide: 'var(--art-green)',
  'teen-patti': 'var(--art-blue)',
  'color-dice': 'var(--art-blue)',
  'ring-of-fortune': 'var(--art-purple)',
  'fish-prawn-crab': 'var(--art-red)',
  sicbo: 'var(--art-yellow)',
};

/** Cover colour (a CSS value) for a game id, the same one its grid card uses. */
export function artColorFor(gameId: string): string {
  const slug = META[gameId]?.slug ?? gameId;
  return ART_COLOR[slug] ?? 'var(--art-green)';
}

export interface CatalogGame {
  id: string;
  name: string;
  /** Short description (shown as the cover tooltip). */
  description: string;
  slug: string;
  category: Exclude<Category, 'All games'>;
  /** Licence price from the game definition, e.g. "$2999". */
  price: string;
  originalPrice?: string;
  /** Mechanic label from the game definition, e.g. "Multiplier". */
  tag: string;
  badge?: 'new' | 'hot' | 'popular';
  isDemo?: boolean;
}

export const BADGE_LABEL = {
  new: 'New',
  hot: 'Hot',
  popular: 'Popular',
} as const;

export function toCatalogGame(game: GameDefinition): CatalogGame {
  const meta = META[game.id];
  return {
    id: game.id,
    name: game.name,
    description: game.description,
    slug: meta?.slug ?? game.id,
    category: meta?.category ?? 'Instant',
    price: game.price ?? 'Live demo',
    tag: game.tag,
    ...(game.originalPrice ? { originalPrice: game.originalPrice } : {}),
    ...(game.badge ? { badge: game.badge } : {}),
    ...(game.isDemo ? { isDemo: game.isDemo } : {}),
  };
}

export const HERO_CHIPS = [
  'Production-ready',
  'Self-contained code',
  'Ship in days · not months',
];

export const STEPS = [
  {
    title: 'Test-drive every game',
    text: 'Sign up free, grab a virtual balance, and play any of the 16 titles right here. Feel the math, the animations, the mobile flow — exactly what your players will get on day one.',
  },
  {
    title: 'Cherry-pick your line-up',
    text: 'One title or all sixteen — per-title pricing, no bundle traps. Pick what you need, send the form, and we reply within 24 hours with pricing and a sample integration.',
  },
  {
    title: 'Ship in days, not months',
    text: 'Each game is one self-contained React folder. Clone, install, register one line in your registry, and push to prod — no other titles bleed in, no shared CSS, no integration spaghetti.',
  },
];

export const PRICING_FEATURES = [
  'Full source code',
  '12 months of updates',
  'Mobile responsive',
  'Self-contained folder',
  'Email support',
  'No revenue share',
];

export interface Tier {
  name: string;
  price: string;
  originalPrice: string;
  tagline: string;
  gameIds: string[];
  style: '' | 'featured' | 'premium';
  highlight?: boolean;
}

export const TIERS: Tier[] = [
  {
    name: 'Simple',
    price: '$2,999',
    originalPrice: '$5,999',
    tagline: 'Fast-paced single-action games. Light math, quick to integrate.',
    gameIds: ['coinflip', 'dice', 'hashdice', 'limbo', 'hilo'],
    style: '',
  },
  {
    name: 'Medium',
    price: '$3,999',
    originalPrice: '$7,999',
    tagline:
      'Richer mechanics — multi-stage rounds, themed boards, deeper math.',
    gameIds: ['wheel', 'keno', 'scratch', 'tower', 'mines', 'double', 'snakes'],
    style: 'featured',
    highlight: true,
  },
  {
    name: 'Complex',
    price: '$4,999',
    originalPrice: '$9,999',
    tagline:
      'Full-stack productions — physics, multi-hand cards, live multipliers.',
    gameIds: ['crash', 'blackjack', 'baccarat', 'videopoker', 'plinko', 'bingo'],
    style: 'premium',
  },
];

export type StackIconKey =
  | 'react'
  | 'typescript'
  | 'vite'
  | 'tailwind'
  | 'zustand'
  | 'framer'
  | 'radix'
  | 'lucide'
  | 'cva'
  | 'yup';

export interface StackItem {
  name: string;
  /** One-line job this tool does in a game module. */
  role: string;
  icon: StackIconKey;
  /** Brand colour; the 3D tile derives its light and dark faces from it. */
  color: string;
}

export const STACK: ReadonlyArray<StackItem> = [
  { name: 'React 19', role: 'UI & game rendering', icon: 'react', color: '#149eca' },
  { name: 'TypeScript', role: 'Typed game engines', icon: 'typescript', color: '#3178c6' },
  { name: 'Vite', role: 'Instant dev & builds', icon: 'vite', color: '#8b5cf6' },
  { name: 'Tailwind CSS', role: 'Themeable styling', icon: 'tailwind', color: '#06b6d4' },
  { name: 'Zustand', role: 'Lightweight game state', icon: 'zustand', color: '#c2410c' },
  { name: 'Framer Motion', role: 'Smooth animations', icon: 'framer', color: '#2563eb' },
  { name: 'Radix UI', role: 'Accessible primitives', icon: 'radix', color: '#6e56cf' },
  { name: 'Lucide', role: 'Crisp icon set', icon: 'lucide', color: '#ef4444' },
  { name: 'CVA', role: 'Variant-driven components', icon: 'cva', color: '#10b981' },
  { name: 'Yup', role: 'Form & input validation', icon: 'yup', color: '#d97706' },
];

export const STACK_STATS: ReadonlyArray<readonly [string, string]> = [
  [String(Object.keys(META).length), 'Playable games'],
  ['1', 'Folder per game'],
  ['0', 'Proprietary runtimes'],
];

export const STACK_PRINCIPLES: ReadonlyArray<{
  icon: 'package' | 'shield' | 'palette' | 'zap';
  title: string;
  text: string;
}> = [
    {
      icon: 'package',
      title: 'Drop-in modules',
      text: 'Each game owns its engine, UI and state. Copy the folder, register it, ship it.',
    },
    {
      icon: 'shield',
      title: 'Typed end to end',
      text: 'Strict TypeScript across game logic and props, so integration mistakes surface at build time.',
    },
    {
      icon: 'palette',
      title: 'Themeable by tokens',
      text: 'Colours, radii and type scale are CSS variables. Re-skin every game from one stylesheet.',
    },
    {
      icon: 'zap',
      title: 'Fast by default',
      text: 'Vite builds with per-game code-splitting, so players only download the game they open.',
    },
  ];

export const FAQS: ReadonlyArray<readonly [string, string]> = [
  [
    'What is GameZone?',
    'GameZone is two things in one: a live demo of 19 original games you can play right here for free, and a marketplace where you can buy any of those games as a clean, self-contained React module for your own platform.',
  ],
  [
    'Can I play the games for free?',
    'Yes. Sign up with an email and you get a virtual starter balance — play any of the 15 games, no real wagers involved. The demo lets you feel exactly how each game runs before deciding to license it.',
  ],
  [
    'How does pricing work?',
    'One-time per-game source licence, tiered by complexity — and launching at 50% off. Simple games (Coin Flip, Dice, Limbo, Hi-Lo) are $2,999 (was $5,999). Mid-tier games (Wheel, Keno, Tower, Mines, Scratch, Double) are $3,999 (was $7,999). The most complex (Crash, Blackjack, Baccarat, Video Poker, Plinko) are $4,999 (was $9,999). No revenue share, no per-MAU fees, no renewal required.',
  ],
  [
    'Can I customise the games after buying?',
    'Yes — you own the source. Theme colours, payouts, RNG, sounds, copy, every animation curve is editable. Each game is a self-contained folder with no shared dependencies on the others, so you can drop one in or rip one out at any time.',
  ],
  [
    'What tech stack do the games use?',
    'React 19 + TypeScript + Vite + Tailwind + Zustand + Framer Motion. Each game ships as a single folder you can drop into any modern React app. Mobile-ready, accessible, and zero external runtime cost.',
  ],
  [
    'How are the games delivered?',
    'After purchase you get a private repo or a zipped folder with the exact games you picked — nothing extra, no other game’s code or CSS. Clone, install, register, ship. Every game comes with its own README covering math and integration.',
  ],
  [
    'Do I get updates and support?',
    'Yes. Every purchase includes 12 months of patches, bug fixes, and minor feature updates, plus email support for integration questions. Renewal is optional — your existing build keeps working either way.',
  ],
  [
    'Can I use my own backend or RNG?',
    'Built for it. The games ship with a clean RNG seam — swap our PRNG for your provably-fair commit/reveal, server-side draw, or any third-party RNG. The UI layer never assumes who rolls the dice.',
  ],
];

export const SOCIAL_LINKS = [
  {
    label: 'Twitter / X',
    href: 'https://x.com/ashrafwbst',
    external: true,
    icon: 'x',
  },
  {
    label: 'GitHub',
    href: 'https://github.com/ashrafwbst',
    external: true,
    icon: 'github',
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/08ashrafwbst/',
    external: true,
    icon: 'linkedin',
  },
  {
    label: 'Email',
    href: 'mailto:arshadmehyar@gmail.com',
    external: false,
    icon: 'mail',
  },
] as const;

export const NAV_LINKS = [
  { label: 'Games', id: 'catalog' },
  { label: 'Pricing', id: 'pricing' },
  // { label: 'How it works', id: 'how-it-works' },
  { label: 'FAQ', id: 'faq' },
];

export const PROMO_URL = 'https://pokarz.com/';
