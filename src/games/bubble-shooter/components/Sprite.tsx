import type { CSSProperties } from 'react';
import { cn } from '../../core';
import { CROC_SHEET, CROC_SHEET_SIZE, type SpriteRect } from '../assets';

const u = (n: number) => `calc(var(--bs-u) * ${Number(n.toFixed(2))})`;

/**
 * One rect of the sprite atlas, placed on a grid of its pixels: `--bs-u`
 * (set on the board) is how many CSS pixels one atlas pixel takes.
 */
export function Sprite({
  rect,
  at = [0, 0],
  className,
  style,
}: {
  rect: SpriteRect;
  at?: readonly [number, number];
  className?: string;
  style?: CSSProperties;
}) {
  const [x, y, w, h] = rect;
  return (
    <span
      aria-hidden
      className={cn('bs-sprite', className)}
      style={{
        left: u(at[0]),
        top: u(at[1]),
        width: u(w),
        height: u(h),
        backgroundImage: `url(${CROC_SHEET})`,
        backgroundSize: `${u(CROC_SHEET_SIZE.w)} ${u(CROC_SHEET_SIZE.h)}`,
        backgroundPosition: `${u(-x)} ${u(-y)}`,
        ...style,
      }}
    />
  );
}
