import {
  forwardRef,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type HTMLAttributes,
} from 'react';

import { cn } from '../lib/cn';
import { TONE_COLOR, type DepthTone } from './tones';

export type Tile3DState = 'idle' | 'pressed' | 'sunk' | 'dim';

interface Tile3DOwnProps {
  tone?: DepthTone;
  /** `sunk` = revealed / pushed into the board, `dim` = inactive. */
  state?: Tile3DState;
  /** Extrusion height in px (default 6). Scaled by the skin's --g-edge-scale. */
  lift?: number;
  /** Corner radius in px (default 12). Scaled by the skin's --g-radius-scale. */
  radius?: number;
}

export interface Tile3DButtonProps
  extends Tile3DOwnProps,
    ButtonHTMLAttributes<HTMLButtonElement> {
  as?: 'button';
}
export interface Tile3DDivProps
  extends Tile3DOwnProps,
    HTMLAttributes<HTMLDivElement> {
  as: 'div';
  interactive?: boolean;
}
export type Tile3DProps = Tile3DButtonProps | Tile3DDivProps;

/**
 * Extruded, glossy tile with a visible bottom edge that sinks when pressed or
 * revealed. The 3D building block of mines, keno, tower, double and chips.
 */
export const Tile3D = forwardRef<HTMLElement, Tile3DProps>(function Tile3D(
  props,
  ref,
) {
  const { tone = 'neutral', state = 'idle', lift = 6, radius = 12, className, style, ...rest } =
    props as Tile3DOwnProps & { className?: string; style?: CSSProperties };
  const merged: CSSProperties = {
    '--tile': TONE_COLOR[tone],
    '--tile-lift': `${lift}px`,
    '--tile-radius': `${radius}px`,
    ...style,
  } as CSSProperties;

  if ((props as Tile3DDivProps).as === 'div') {
    const { as: _as, interactive, ...divRest } = rest as Tile3DDivProps;
    void _as;
    return (
      <div
        ref={ref as React.Ref<HTMLDivElement>}
        data-state={state}
        data-interactive={interactive ? 'true' : undefined}
        className={cn('g-tile3d', className)}
        style={merged}
        {...divRest}
      />
    );
  }
  const { as: _as, type = 'button', ...btnRest } = rest as Tile3DButtonProps;
  void _as;
  return (
    <button
      ref={ref as React.Ref<HTMLButtonElement>}
      type={type}
      data-state={state}
      className={cn('g-tile3d', className)}
      style={merged}
      {...btnRest}
    />
  );
});
