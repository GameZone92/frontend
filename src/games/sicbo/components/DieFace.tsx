import { memo } from 'react';
import { cn } from '../../core';
import type { SicBoFace } from '../types';
import { PIPS, RED_PIPS, pipRadius } from '../utils/pips';

/**
 * One face of a die, flat. `board` is the dark face on the board's spots;
 * `ivory` is a real die, for the history, the panels and the verifier. Sized
 * by `className` (or `size`, in px).
 */
export const DieFace = memo(function DieFace({
  value,
  tone = 'board',
  size,
  className,
  title,
}: {
  value: SicBoFace;
  tone?: 'board' | 'ivory';
  size?: number;
  className?: string;
  title?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className={cn('sb-die shrink-0', `is-${tone}`, className)}
      style={size ? { width: size, height: size } : undefined}
    >
      <rect className="sb-die-body" x="1" y="1" width="22" height="22" rx="5" />
      {PIPS[value].map(([x, y]) => (
        <circle
          key={`${x}-${y}`}
          className={RED_PIPS.has(value) ? 'sb-pip is-red' : 'sb-pip'}
          cx={x}
          cy={y}
          r={pipRadius(value)}
        />
      ))}
    </svg>
  );
});

/** Three faces in a row, as a roll reads in the history and the panels. */
export function DiceRow({
  dice,
  size = 20,
  tone = 'ivory',
  className,
}: {
  dice: readonly SicBoFace[];
  size?: number;
  tone?: 'board' | 'ivory';
  className?: string;
}) {
  return (
    <span className={cn('inline-flex items-center gap-0.5', className)}>
      {dice.map((d, i) => (
        <DieFace key={i} value={d} size={size} tone={tone} />
      ))}
    </span>
  );
}
