import { GameAsset, Tile3D, cn } from '../../core';
import type { DoubleColor } from '../types';
import { colorForNumber } from '../utils/double';
import { COLOR_TONE, tileColorStyle } from './tileStyles';

const TEXT_CLASS: Record<DoubleColor, string> = {
  red: 'text-(--g-fg)',
  black: 'text-(--g-fg)',
  green: 'text-(--g-success-fg)',
};

interface DoubleTileProps {
  number: number;
  size?: number;
  /** Winning tile settling under the pointer. */
  highlight?: boolean;
}

/** Beveled, extruded tile of the rotating track. */
export function DoubleTile({ number, size = 80, highlight = false }: DoubleTileProps) {
  const color = colorForNumber(number);
  return (
    <Tile3D
      as="div"
      tone={COLOR_TONE[color]}
      lift={6}
      radius={12}
      className={cn(
        'flex shrink-0 items-center justify-center',
        TEXT_CLASS[color],
        highlight && 'g-halo -translate-y-2 scale-110 outline-2 outline-offset-2 outline-(--g-fg)',
      )}
      style={{
        zIndex: highlight ? 20 : 1,
        width: size,
        height: size,
        transition:
          'translate 0.4s cubic-bezier(.2,1.4,.4,1), scale 0.4s cubic-bezier(.2,1.4,.4,1)',
        ...tileColorStyle(color),
        ...(highlight ? { ['--halo' as string]: 'color-mix(in oklab, var(--g-fg) 60%, transparent)' } : null),
      }}
    >
      {/* face art (slot double-tile-<colour>): a background layer under the number / gem */}
      <GameAsset
        slot={`double-tile-${color}`}
        data={{ number, size }}
        fit="fill"
        className="absolute inset-0 size-full rounded-[inherit]"
        fallback={null}
      />
      {color === 'green' ? (
        <svg
          viewBox="0 0 24 24"
          className="relative"
          width={size * 0.5}
          height={size * 0.5}
          fill="currentColor"
          style={{
            filter:
              'drop-shadow(0 calc(2px * var(--g-edge-scale)) 0 oklch(0 0 0 / calc(0.35 * var(--g-shadow))))',
          }}
        >
          <path d="M6 4h12l3 5-9 11L3 9z" />
          <path
            d="M3 9h18M9 4l3 5-3 0M15 4l-3 5 3 0M12 9l-3 0M12 9l3 0"
            fill="none"
            stroke="var(--g-success)"
            strokeOpacity={0.6}
            strokeWidth="0.8"
          />
        </svg>
      ) : (
        <span
          className="relative font-(family-name:--g-font-heading) font-bold tracking-[-0.02em]"
          style={{
            fontSize: size * 0.42,
            textShadow:
              '0 calc(2px * var(--g-edge-scale)) 0 oklch(0 0 0 / calc(0.35 * var(--g-shadow)))',
          }}
        >
          {number}
        </span>
      )}
    </Tile3D>
  );
}
