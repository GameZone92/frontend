import { useId, type SVGProps } from 'react';

import { cn } from '../lib/cn';
import { GameAsset, useSkinVar } from '../skin';

export interface Bomb3DProps extends SVGProps<SVGSVGElement> {
  size?: number;
  /** Lit fuse spark. */
  lit?: boolean;
}

/**
 * Round bomb with a fuse (mines, tower busts). Asset slot `bomb`; tokens
 * `--g-bomb-hi / --g-bomb / --g-bomb-lo / --g-bomb-cap / --g-bomb-fuse` recolour the default art.
 */
export function Bomb3D({ size = 48, lit = true, className, ...rest }: Bomb3DProps) {
  const id = useId();
  const flat = useSkinVar('--g-finish', 'glossy') === 'flat'; // flat finish: solid body, no highlight
  const svg = (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      aria-hidden
      className={cn('g-drop', className)}
      {...rest}
    >
      <defs>
        <radialGradient id={`${id}-body`} cx="34%" cy="30%" r="75%">
          <stop offset="0" style={{ stopColor: 'var(--g-bomb-hi, oklch(0.55 0 0))' }} />
          <stop offset=".45" style={{ stopColor: 'var(--g-bomb, oklch(0.22 0 0))' }} />
          <stop offset="1" style={{ stopColor: 'var(--g-bomb-lo, oklch(0.08 0 0))' }} />
        </radialGradient>
        <radialGradient id={`${id}-spark`}>
          <stop offset="0" stopColor="white" />
          <stop offset=".35" stopColor="var(--g-gold)" />
          <stop offset="1" stopColor="var(--g-danger)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path
        d="M40 15 Q46 8 52 12"
        fill="none"
        style={{ stroke: 'var(--g-bomb-fuse, oklch(0.7 0.05 80))' }}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <rect
        x="34"
        y="14"
        width="10"
        height="8"
        rx="2"
        style={{ fill: 'var(--g-bomb-cap, oklch(0.3 0 0))' }}
        transform="rotate(22 39 18)"
      />
      <circle
        cx="30"
        cy="38"
        r="21"
        style={{ fill: flat ? 'var(--g-bomb, oklch(0.26 0 0))' : `url(#${id}-body)` }}
      />
      {flat ? null : (
        <ellipse cx="22" cy="28" rx="7" ry="4.5" fill="white" opacity=".35" transform="rotate(-30 22 28)" />
      )}
      {lit ? (
        <>
          <circle cx="52" cy="12" r="9" fill={flat ? 'var(--g-gold)' : `url(#${id}-spark)`} />
          <path d="M52 5v5M45 12h5M59 12h-5M47 7l3 3M57 7l-3 3" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
        </>
      ) : null}
    </svg>
  );
  return (
    <GameAsset
      slot="bomb"
      data={{ size, lit }}
      className={cn('g-drop', className)}
      style={{ width: size, height: size }}
      fallback={svg}
    />
  );
}
