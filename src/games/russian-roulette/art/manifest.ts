/**
 * Every piece of Russian Roulette art, and where its image comes from.
 *
 * Images are discovered, not imported: whatever sits in `../assets/images` is
 * picked up by file name (any of the extensions below). A missing file is not
 * a build error, the piece just renders its HTML fallback. To re-skin the game,
 * drop new files with the same names into that folder (or point the slots
 * somewhere else, see `useRouletteArt` in `RouletteArt.tsx`).
 */
const FILES = import.meta.glob<string>('../assets/images/*.{png,webp,avif,jpg,jpeg,gif,svg}', {
  eager: true,
  import: 'default',
});

const BUNDLED: Record<string, string> = {};
for (const [path, url] of Object.entries(FILES)) {
  const name = path.split('/').pop()?.replace(/\.[^.]+$/, '');
  if (name) BUNDLED[name] = url;
}

export type RoulettePiece =
  | 'stage'
  | 'lamp'
  | 'lamp-light'
  | 'enemy'
  | 'enemy-loose'
  | 'enemy-win'
  | 'table'
  | 'revolver-table'
  | 'revolver-enemy'
  | 'revolver-flash'
  | 'revolver-cylinder'
  | 'bullet'
  | 'coins'
  | 'player-hand-left'
  | 'player-hand-right'
  | 'blood-splatter';

export interface RouletteArtPiece {
  /** `<GameAsset>` slot: a skin, `GameAssetsProvider` or `--g-asset-<slot>` overrides the file. */
  slot: string;
  /** File name in `assets/images`, without extension. */
  file: string;
  /** Width / height of the art (of one frame for sprites). Boxes are sized from it, so fallbacks line up. */
  ratio: number;
  /** Horizontal sprite sheet: number of equal frames, left to right. */
  frames?: number;
  /** What the art shows, for whoever draws a replacement. */
  about: string;
}

export const ROULETTE_ART: Record<RoulettePiece, RouletteArtPiece> = {
  stage: {
    slot: 'russian-roulette-stage',
    file: 'stage',
    ratio: 1680 / 1200,
    about: 'Room behind the scene, covers the whole stage. Keep the edges dark, they fade into the frame.',
  },
  lamp: {
    slot: 'russian-roulette-lamp',
    file: 'lamp',
    ratio: 198 / 377,
    about: 'Lantern standing on the table, left of the gun.',
  },
  'lamp-light': {
    slot: 'russian-roulette-lamp-light',
    file: 'lamp-light',
    ratio: 1,
    about: 'Halo behind the lantern glass (blurred, screen blended, flickers; it dips on a shot).',
  },
  enemy: {
    slot: 'russian-roulette-enemy',
    file: 'enemy',
    ratio: 800 / 944,
    about: 'The opponent, standing behind the table; the table hides everything below the chest.',
  },
  'enemy-loose': {
    slot: 'russian-roulette-enemy-loose',
    file: 'enemy-loose',
    ratio: 800 / 944,
    about: 'The opponent after he is shot (you win). Same box as the enemy.',
  },
  'enemy-win': {
    slot: 'russian-roulette-enemy-win',
    file: 'enemy-win',
    ratio: 800 / 944,
    about: 'The opponent smiling after you are shot (you lose). Same box as the enemy.',
  },
  table: {
    slot: 'russian-roulette-table',
    file: 'table',
    ratio: 1318 / 899,
    about: 'Round table in front of the enemy.',
  },
  'revolver-table': {
    slot: 'russian-roulette-revolver-table',
    file: 'revolver-table',
    ratio: 1192 / 402,
    about: 'The revolver lying on the table, barrel to the left. On your turn your hand drags this same art up to your temple.',
  },
  'revolver-enemy': {
    slot: 'russian-roulette-revolver-enemy',
    file: 'revolver-enemy',
    ratio: 1196 / 635,
    about: 'The revolver raised during a round, side view, barrel to the right; the muzzle is the top right corner.',
  },
  'revolver-flash': {
    slot: 'russian-roulette-revolver-flash',
    file: 'revolver-flash',
    ratio: 275 / 344,
    about: 'Muzzle flash, bursting to the right from a point near its left edge.',
  },
  'revolver-cylinder': {
    slot: 'russian-roulette-revolver-cylinder',
    file: 'revolver-cylinder',
    ratio: 352 / 353,
    about: 'Cylinder seen from the back, six holes, one straight up. Hole positions are set in layout.ts.',
  },
  bullet: {
    slot: 'russian-roulette-bullet',
    file: 'bullet',
    ratio: 1,
    about: 'Back of a cartridge (brass rim and primer), drawn inside a loaded hole. Square.',
  },
  coins: {
    slot: 'russian-roulette-coins',
    file: 'coins',
    ratio: 2484 / 7 / 300,
    frames: 7,
    about: 'Sprite sheet of growing coin piles, 7 equal frames left to right: the prize on the table.',
  },
  'player-hand-left': {
    slot: 'russian-roulette-player-hand-left',
    file: 'hand_left',
    ratio: 818 / 832,
    about: 'Your left arm, seen through your eyes: sleeve from the bottom-left corner, curled fist at the top right resting on the table.',
  },
  'player-hand-right': {
    slot: 'russian-roulette-player-hand-right',
    file: 'hand_right',
    ratio: 817 / 758,
    about: 'Your right arm, the mirror of the left: sleeve from the bottom-right corner, curled fist at the top left. The fist (HAND_FIST in layout.ts) closes on the revolver grip.',
  },
  'blood-splatter': {
    slot: 'russian-roulette-blood-splatter',
    file: 'blood-splatter',
    ratio: 631 / 521,
    about: 'Splatter over the centre of the view when your own shot fires; it stays until the next bet.',
  },
};

/** URL of the piece's file in `assets/images`, or null when there is none. */
export function bundledArtUrl(piece: RoulettePiece): string | null {
  return BUNDLED[ROULETTE_ART[piece].file] ?? null;
}
