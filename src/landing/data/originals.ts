/** Copy for the All Originals page (`/games`). */

export const SORT_OPTIONS = [
  { value: 'popular', label: 'Popular' },
  { value: 'az', label: 'Name: A to Z' },
  { value: 'za', label: 'Name: Z to A' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
] as const;
export type SortKey = (typeof SORT_OPTIONS)[number]['value'];

/** Games shown before the first "Load more". */

export const ORIGINALS_INTRO =
  'GameZone Originals are the in-house games behind this platform: crash, grid, card and lottery titles built by one studio, to one standard. Every one of them runs right here in demo mode, and every one of them can ship on your site as clean, self-contained source code.';

export const ORIGINALS_SECTIONS: ReadonlyArray<{
  title: string;
  body: string;
}> = [
  {
    title: 'Payouts from published formulas',
    body: 'Each game’s multipliers come from a documented formula, not a black box. The house edge, the payout table and the odds of every outcome are written down in the game’s rules, and the same maths ships in the source you license.',
  },
  {
    title: 'Provably fair by default',
    body: 'Outcomes are derived from a server seed, a client seed and a nonce. Players can rotate their seed and check any finished round on the Provably Fair page, so nobody has to take the operator’s word for a result.',
  },
  {
    title: 'One folder per game',
    body: 'A game owns its engine, interface, state and sounds. Copy the folder into any React app, register it in one line, and it runs without pulling in any other title’s code or styles.',
  },
];

export const ORIGINALS_FAQS: ReadonlyArray<readonly [string, string]> = [
  [
    'What are GameZone Originals?',
    'They are the games built in-house by GameZone, as opposed to third-party slots or live tables. Each one is available to play in demo mode here and to license as source code for your own platform.',
  ],
  [
    'Can I try a game before licensing it?',
    'Yes. Open any game from this page to play it with a demo balance. What you see is exactly what your players get: the same maths, animations and mobile layout.',
  ],
  [
    'Are GameZone Originals provably fair?',
    'Yes. Every round can be verified from its server seed, client seed and nonce. The Provably Fair page explains the process and lets you check any result yourself.',
  ],
  [
    'Can I license only some of the games?',
    'Yes. Pricing is per game, tiered by complexity. Pick one title or the whole line-up and you receive only the folders you chose.',
  ],
  [
    'Do new games get added?',
    'The line-up grows over time. New releases appear on this page first, and existing licences receive 12 months of fixes and updates.',
  ],
];
