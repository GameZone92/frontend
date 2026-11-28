import { SYMBOL_IDS, type SymbolId } from '../engine/symbols';
import { iconOf, loadIcon } from './symbolIcons';

/**
 * Every symbol pre-rendered once into a small PNG (blob URL), for the spinning
 * reels. A spin's column is a few hundred cells; as plain <img> elements of an
 * already-decoded picture they cost almost nothing to create and paint, where
 * SVG <use> instances would each clone and restyle their symbol's subtree.
 *
 * The picture is exactly the symbol art (SymbolArt.tsx): the same icon, frame,
 * clip and recolouring, or the vector art serialised from the sprite. Until it
 * is ready the reels fall back to the sprite.
 */

/** Pixels per side: sharp up to ~160 CSS px cells on a 2× screen. */
const SIZE = 320;

const urls = new Map<SymbolId, string>();
/** The decoded pictures, kept alive so every reel cell reuses the same bitmap. */
const decoded: HTMLImageElement[] = [];
let preparing: Promise<void> | null = null;

/** The pre-rendered picture of a symbol, once ready. */
export const rasterUrl = (id: SymbolId): string | undefined => urls.get(id);

const loadUrl = (url: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('symbol image failed'));
    img.src = url;
  });

async function render(id: SymbolId): Promise<void> {
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const k = SIZE / 100;
  const icon = iconOf(id);

  if (icon) {
    const img = await loadIcon(icon.src);
    const { scale, dy, clipBottom } = icon.frame;
    const size = 100 * scale;
    const offset = (100 - size) / 2;
    ctx.save();
    if (clipBottom !== undefined) {
      ctx.beginPath();
      ctx.rect(0, 0, SIZE, clipBottom * k);
      ctx.clip();
    }
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, offset * k, (offset + dy) * k, size * k, size * k);
    ctx.restore();
    if (icon.recolor === 'swap-red-blue') {
      const data = ctx.getImageData(0, 0, SIZE, SIZE);
      const px = data.data;
      for (let i = 0; i < px.length; i += 4) {
        const r = px[i]!;
        px[i] = px[i + 2]!;
        px[i + 2] = r;
      }
      ctx.putImageData(data, 0, 0);
    }
  } else {
    // Vector art: serialise the symbol from the sprite (with the shared gradients) and draw it.
    const symbol = document.getElementById(`ss-sym-${id}`);
    if (!symbol) return;
    const defs = document.querySelector('.ss-symbol-defs defs');
    const markup =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${SIZE}" height="${SIZE}">` +
      `${defs ? `<defs>${defs.innerHTML}</defs>` : ''}${symbol.innerHTML}</svg>`;
    const svgUrl = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml' }));
    try {
      ctx.drawImage(await loadUrl(svgUrl), 0, 0, SIZE, SIZE);
    } finally {
      URL.revokeObjectURL(svgUrl);
    }
  }

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const img = await loadUrl(url);
  await img.decode?.().catch(() => undefined);
  decoded.push(img);
  urls.set(id, url);
}

/**
 * Renders every symbol (once per page). Call after the sprite and the shared
 * defs are mounted. Never rejects: a symbol that fails keeps using the sprite.
 */
export function prepareSymbolRasters(): Promise<void> {
  if (typeof document === 'undefined') return Promise.resolve();
  preparing ??= Promise.all(SYMBOL_IDS.map((id) => render(id).catch(() => undefined))).then(() => undefined);
  return preparing;
}
