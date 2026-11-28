import { memo } from 'react';
import { cn } from '../../core';
import slotsSamuraiBg from '../../../assets/games/slots-samurai/images/slots-samurai-bg.png';

export type BackdropMode = 'base' | 'free';

/** Drifting bamboo leaves (HTML layers, transform-only animation). */
const LEAVES = Array.from({ length: 12 }, (_, i) => ({
  left: (i * 67 + 5) % 100,
  delay: -((i * 1.9) % 13),
  duration: 11 + ((i * 7) % 7),
  size: 10 + ((i * 5) % 6),
  drift: (i % 2 ? 1 : -1) * (30 + ((i * 13) % 50)),
}));

/**
 * The scene behind the reels: the background painting, cropped to cover the
 * whole stage (header row included, see `.ss-backdrop` in skin.css). Free Spins
 * dims it to a moonlit tint and turns the leaves pale blue.
 *
 * Performance: the image never animates (it is painted once into its own
 * layer); only the drifting leaves move, as HTML layers (transform / opacity).
 */
export const Backdrop = memo(function Backdrop({ mode }: { mode: BackdropMode }) {
  return (
    <div className={cn('ss-backdrop', `is-${mode}`)} aria-hidden>
      <img src={slotsSamuraiBg} alt="" className="ss-scene" decoding="async" draggable={false} />
      <div className="ss-leaves">
        {LEAVES.map((p, i) => (
          <span
            key={i}
            className="ss-leaf"
            style={{
              left: `${p.left}%`,
              width: p.size,
              height: p.size * 0.42,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              ['--ss-drift' as string]: `${p.drift}px`,
            }}
          />
        ))}
      </div>
      <div className="ss-vignette" />
    </div>
  );
});
