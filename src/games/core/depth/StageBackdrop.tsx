import { cn } from '../lib/cn';

/**
 * - `spotlight`: accent light from the top over a faint grid (default)
 * - `felt`: card-table surface with a rim arc (blackjack, baccarat, poker)
 * - `floor`: receding perspective floor (tower, plinko, dice)
 * - `void`: plain dark gradient
 *
 * Skin hooks: `--g-bd-opacity` / `--g-bd-grid` dial the scene down (0 = flat);
 * `--g-tex-stage` (+ `-size`, `-opacity`) lays a texture over (or instead of)
 * the scene; `--g-tex-felt` textures the `felt` scene itself.
 */
export type StageBackdropVariant = 'spotlight' | 'felt' | 'floor' | 'void' | 'none';

export interface StageBackdropProps {
  variant?: StageBackdropVariant;
  className?: string;
}

export function StageBackdrop({ variant = 'spotlight', className }: StageBackdropProps) {
  return (
    <>
      {variant === 'none' ? null : (
        <div aria-hidden className={cn('g-backdrop', `g-backdrop-${variant}`, className)} />
      )}
      <div aria-hidden className="g-backdrop-tex" />
    </>
  );
}
