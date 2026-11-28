import { GameAsset, Orb3D, cn } from '../../core';
import { ballTone } from '../utils/bingo';

const FILL = { width: '100%', height: '100%' };

export interface BingoBallProps {
  number: number;
  /** Sets the ball's box (e.g. `size-7`); the ball fills it. */
  className?: string;
  /** Number text size, e.g. `text-(length:--g-text-xs)`. */
  textClassName?: string;
}

/** One drawn ball (store-free; also used by the fair frame). Skin slot `bingo-ball`. */
export function BingoBall({ number, className, textClassName }: BingoBallProps) {
  const tone = ballTone(number);
  return (
    <span className={cn('relative inline-flex shrink-0 items-center justify-center', className)}>
      <GameAsset
        slot="bingo-ball"
        data={{ number, tone }}
        className="absolute inset-0 size-full"
        fallback={<Orb3D tone={tone} className="absolute inset-0" style={FILL} />}
      />
      <span
        className={cn(
          'relative z-10 font-bold tabular-nums leading-none',
          tone === 'gold'
            ? 'text-(--g-gold-fg)'
            : tone === 'success'
              ? 'text-(--g-bingo-ball-fg,var(--g-success-fg))'
              : 'text-(--g-bingo-ball-fg,var(--g-fg))',
          textClassName ?? 'text-(length:--g-text-2xs)',
        )}
      >
        {number}
      </span>
    </span>
  );
}
