import type { SymbolId } from '../engine/symbols';

/**
 * The painted symbol icons: `src/assets/games/slots-samurai/images/symbols/`,
 * picked up by file name (see ICON_FILE). Adding e.g. `mask.png` there switches
 * the Golden Mask over to it with no code change. Shared by the SVG symbol art
 * (SymbolArt.tsx) and the pre-rendered reel images (symbolRaster.ts), so both
 * always show the same picture.
 */

/** The icon files, by file name without the extension (`red-samurai` → its URL). */
const ICONS: Record<string, string> = Object.fromEntries(
  Object.entries(
    import.meta.glob<string>('../../../assets/games/slots-samurai/images/symbols/*.{png,webp,avif,svg}', {
      eager: true,
      import: 'default',
    }),
  ).map(([path, url]) => [path.split('/').pop()!.replace(/\.[^.]+$/, '').toLowerCase(), url]),
);

/** The icon file each symbol uses, if present. */
export const ICON_FILE: Record<SymbolId, string> = {
  RED_SAMURAI: 'red-samurai',
  BLUE_SAMURAI: 'blue-samurai',
  KATANA: 'katana',
  DRAGON: 'dragon',
  MASK: 'mask',
  A: 'a',
  K: 'k',
  Q: 'q',
  J: 'j',
  TEN: 'ten',
  WILD: 'wild',
  SCATTER: 'scatter',
};

export type Recolor = 'swap-red-blue';

/**
 * A symbol with no icon file of its own can be drawn from another icon,
 * recoloured. Its own file, once added, wins.
 */
const DERIVED_ICON: Partial<Record<SymbolId, { from: string; recolor: Recolor }>> = {
  // The Blue Samurai: the red samurai's helmet with red and blue swapped (crimson → blue, gold → moonlit silver-blue).
  BLUE_SAMURAI: { from: 'red-samurai', recolor: 'swap-red-blue' },
};

/**
 * How an icon sits in its 100 × 100 cell. The icons are square with transparent
 * padding round the art, so they are drawn a little larger than the cell to
 * fill it. `clipBottom` cuts the picture off below that line (in cell units):
 * the katana icon carries a loose glow under the blade.
 */
export interface IconFrame {
  scale: number;
  dy: number;
  clipBottom?: number;
}
const DEFAULT_FRAME: IconFrame = { scale: 1.16, dy: 0 };
const ICON_FRAME: Partial<Record<SymbolId, IconFrame>> = {
  KATANA: { scale: 1.16, dy: 5, clipBottom: 90 },
};

export interface SymbolIcon {
  src: string;
  frame: IconFrame;
  recolor?: Recolor;
}

/** The icon a symbol is drawn with: its own file, else one recoloured for it, else null (vector art). */
export function iconOf(id: SymbolId): SymbolIcon | null {
  const frame = ICON_FRAME[id] ?? DEFAULT_FRAME;
  const own = ICONS[ICON_FILE[id]];
  if (own) return { src: own, frame };
  const derived = DERIVED_ICON[id];
  const from = derived ? ICONS[derived.from] : undefined;
  return derived && from ? { src: from, frame, recolor: derived.recolor } : null;
}

/** Symbols whose icon is clipped (each gets a clip path in SymbolDefs). */
export const CLIPPED: readonly { id: SymbolId; bottom: number }[] = (Object.keys(ICON_FRAME) as SymbolId[]).flatMap((id) => {
  const bottom = ICON_FRAME[id]?.clipBottom;
  return bottom === undefined ? [] : [{ id, bottom }];
});

/*
 * Every icon starts loading and decoding as soon as the game loads, so no reel
 * ever waits for an image (no blank cells on the first spin).
 */
const PRELOADED = new Map<string, HTMLImageElement>();
if (typeof window !== 'undefined' && typeof Image !== 'undefined') {
  for (const url of Object.values(ICONS)) {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    img.decode?.().catch(() => undefined);
    PRELOADED.set(url, img);
  }
}

/** The icon as a loaded image (resolves once it can be drawn). */
export function loadIcon(url: string): Promise<HTMLImageElement> {
  const img = PRELOADED.get(url) ?? Object.assign(new Image(), { src: url });
  if (img.complete && img.naturalWidth > 0) return Promise.resolve(img);
  return new Promise((resolve, reject) => {
    img.addEventListener('load', () => resolve(img), { once: true });
    img.addEventListener('error', () => reject(new Error(`Could not load ${url}`)), { once: true });
  });
}
