import { forwardRef, type CSSProperties, type InputHTMLAttributes } from 'react';

import { cn } from '../lib/cn';

export interface GameSliderProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'min' | 'max'> {
  value: number;
  min: number;
  max: number;
}

/** Range slider with an accent-filled track up to the current value. */
export const GameSlider = forwardRef<HTMLInputElement, GameSliderProps>(
  function GameSlider({ value, min, max, className = "mb-2", style, ...rest }, ref) {
    const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;
    return (
      <input
        ref={ref}
        type="range"
        min={min}
        max={max}
        value={value}
        className={cn('g-slider', className)}
        style={{ ...style, '--g-slider-fill': `${pct}%` } as CSSProperties}
        {...rest}
      />
    );
  },
);
