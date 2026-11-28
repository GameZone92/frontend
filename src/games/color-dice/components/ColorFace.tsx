import type { CSSProperties } from 'react';
import { GameAsset, cn } from '../../core';
import type { ColorDiceColor } from '../types';
import { COLOR_FILL, SPARK, SPARK_INK, colorPanelStyle } from '../utils/colorStyle';

/**
 * One color's face: a panel in the color, or the skin's
 * `color-dice-face-<color>` art.
 */
export function ColorPanel({
  color,
  className,
  style,
}: {
  color: ColorDiceColor;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <GameAsset
      slot={`color-dice-face-${color}`}
      data={{ color }}
      fit="cover"
      className={className}
      style={style}
      fallback={
        <div
          aria-hidden
          className={cn('relative grid place-items-center overflow-hidden', className)}
          style={{ ...colorPanelStyle(color), ...style }}
        />
      }
    />
  );
}

/** The spark's bolt. */
export function BoltIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M13.5 2 4.5 13.6h6.1L9.4 22l9.1-12h-6.2L13.5 2Z" />
    </svg>
  );
}

/** The spark's gold badge, as on the board: the bolt and what it pays per die. */
export function SparkBadge({ multiplier, className }: { multiplier: number; className?: string }) {
  return (
    <span
      className={cn(
        'flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-(length:--g-text-2xs) leading-none font-black tabular-nums',
        className,
      )}
      style={{ background: SPARK, color: SPARK_INK }}
    >
      <BoltIcon className="size-3" />
      {multiplier}×
    </span>
  );
}

/** A small tile of the color, as on the board (the history, the verifier). */
export function ColorTile({ color, className }: { color: ColorDiceColor; className?: string }) {
  return (
    <ColorPanel
      color={color}
      className={cn(
        'size-4 shrink-0 rounded-[4px] shadow-[inset_0_-2px_0_oklch(0_0_0/0.22),inset_0_1px_0_oklch(1_0_0/0.22)]',
        className,
      )}
      style={{ backgroundImage: 'none', backgroundColor: COLOR_FILL[color] }}
    />
  );
}
