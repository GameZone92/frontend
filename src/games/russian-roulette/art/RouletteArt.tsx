import { useState, type CSSProperties, type ReactNode } from 'react';
import { GameAsset, cn, useGameAsset } from '../../core';
import { ROULETTE_ART, bundledArtUrl, type RoulettePiece } from './manifest';

export type ResolvedArt =
  /** An image URL; call `onError` when it fails so the fallback takes over. */
  | { kind: 'image'; src: string; onError: () => void }
  /** A skin or the host supplied an element or component for the slot. */
  | { kind: 'custom' }
  | { kind: 'none' };

/**
 * Resolves a piece to its art. Order: the slot's override (`GameAssetsProvider`,
 * the active skin, `--g-asset-<slot>`), then the file in `assets/images`, then
 * nothing (the caller draws its HTML fallback). An image that fails to load
 * counts as nothing.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useRouletteArt(piece: RoulettePiece): ResolvedArt {
  const override = useGameAsset(ROULETTE_ART[piece].slot);
  const [failed, setFailed] = useState<string | null>(null);

  if (override != null && typeof override !== 'string') return { kind: 'custom' };
  const src = typeof override === 'string' ? override : bundledArtUrl(piece);
  if (!src || src === failed) return { kind: 'none' };
  return { kind: 'image', src, onError: () => setFailed(src) };
}

export interface RouletteArtProps {
  piece: RoulettePiece;
  /** HTML/SVG drawing used when the piece has no art; it should fill the box. */
  fallback: ReactNode;
  className?: string;
  style?: CSSProperties;
  fit?: 'contain' | 'cover';
  data?: Record<string, unknown>;
}

/** One piece of art, filling its parent box, or its fallback. */
export function RouletteArt({ piece, fallback, className, style, fit = 'contain', data }: RouletteArtProps) {
  const art = useRouletteArt(piece);
  const slot = ROULETTE_ART[piece].slot;

  if (art.kind === 'custom') {
    return <GameAsset slot={slot} fallback={fallback} className={cn('h-full w-full', className)} style={style} data={data} />;
  }
  if (art.kind === 'none') return <>{fallback}</>;
  return (
    <img
      src={art.src}
      alt=""
      aria-hidden
      draggable={false}
      data-g-asset={slot}
      onError={art.onError}
      className={cn(
        'pointer-events-none block h-full w-full select-none',
        fit === 'cover' ? 'object-cover' : 'object-contain',
        className,
      )}
      style={style}
    />
  );
}
