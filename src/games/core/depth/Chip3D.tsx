import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';

import { cn } from '../lib/cn';
import { GameAsset, useGameAsset } from '../skin';
import { TONE_COLOR, type DepthTone } from './tones';

export interface Chip3DProps extends HTMLAttributes<HTMLDivElement> {
  tone?: DepthTone;
  /** Diameter in px. */
  size?: number;
  /** Printed on the chip face. */
  children?: ReactNode;
}

/**
 * games chip with striped rim and a visible edge.
 * Asset slot `chip`: an image / component replaces the chip body; the label stays on top.
 */
export function Chip3D({ tone = 'accent', size = 56, className, style, children, ...rest }: Chip3DProps) {
  const asset = useGameAsset('chip');
  const isDarkText = tone === 'gold';
  return (
    <div
      className={cn('relative grid shrink-0 place-items-center', asset == null && 'g-chip3d', className)}
      style={{ '--chip': TONE_COLOR[tone], width: size, height: size, ...style } as CSSProperties}
      {...rest}
    >
      {asset != null ? (
        <GameAsset slot="chip" fallback={null} data={{ tone, size }} className="absolute inset-0 size-full" />
      ) : null}
      {children != null ? (
        <span
          className={cn(
            'relative z-10 flex items-center justify-center font-(family-name:--g-font-heading) font-black tabular-nums tracking-tighter leading-none select-none max-w-[82%] overflow-hidden text-ellipsis whitespace-nowrap',
            isDarkText ? 'text-slate-950 font-black' : 'text-white font-bold'
          )}
          style={{
            fontSize:
              typeof children === 'string' && children.length >= 4
                ? Math.max(7, Math.round(size * 0.25))
                : typeof children === 'string' && children.length === 3
                ? Math.max(8, Math.round(size * 0.29))
                : Math.round(size * 0.32),
            color: isDarkText ? '#090d16' : '#ffffff',
            textShadow: isDarkText
              ? '0 0.5px 0 rgba(255, 255, 255, 0.4)'
              : '0 1px 2px rgba(0, 0, 0, 0.85), 0 0 1px rgba(0, 0, 0, 0.9)',
          }}
        >
          {children}
        </span>
      ) : null}
    </div>
  );
}

export interface ChipStackProps {
  count: number;
  tone?: DepthTone;
  size?: number;
  /** Vertical offset per chip in px (default 6). */
  gap?: number;
  /** Label on the top chip. */
  label?: ReactNode;
  className?: string;
}

/** Vertical stack of chips; the top chip carries the label. */
export function ChipStack({ count, tone = 'accent', size = 56, gap = 6, label, className }: ChipStackProps) {
  const n = Math.max(1, Math.min(count, 12));
  return (
    <div
      className={cn('relative', className)}
      style={{ width: size, height: size + gap * (n - 1) + 8 }}
    >
      {Array.from({ length: n }, (_, i) => {
        const fromBottom = i;
        const top = n - 1 - fromBottom;
        return (
          <Chip3D
            key={i}
            tone={tone}
            size={size}
            className="absolute left-0"
            style={{ bottom: fromBottom * gap }}
          >
            {top === 0 ? label : undefined}
          </Chip3D>
        );
      })}
    </div>
  );
}
