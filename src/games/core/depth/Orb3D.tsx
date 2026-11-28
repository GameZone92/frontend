import type { CSSProperties, HTMLAttributes } from 'react';

import { cn } from '../lib/cn';
import { TONE_COLOR, type DepthTone } from './tones';

export interface Orb3DProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: DepthTone;
  /** Diameter in px. */
  size?: number;
}

/** Shaded sphere (plinko ball and pegs, markers, indicators). */
export function Orb3D({ tone = 'accent', size = 16, className, style, ...rest }: Orb3DProps) {
  return (
    <span
      className={cn('g-orb inline-block shrink-0', className)}
      style={{ '--orb': TONE_COLOR[tone], width: size, height: size, ...style } as CSSProperties}
      {...rest}
    />
  );
}
