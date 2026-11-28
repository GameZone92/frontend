import { useId, type SVGProps } from 'react';

import { cn } from '../lib/cn';
import { GameAsset, useSkinVar } from '../skin';
import { TONE_COLOR, darken, lighten, type DepthTone } from './tones';

export interface Gem3DProps extends Omit<SVGProps<SVGSVGElement>, 'tone'> {
  tone?: DepthTone;
  size?: number;
}

/**
 * Faceted diamond (mines safe tile, keno hit, wins).
 * Asset slot `gem` (component assets receive `data: { tone, size }`).
 */
export function Gem3D({ tone = 'success', size = 48, className, ...rest }: Gem3DProps) {
  const id = useId();
  const flat = useSkinVar('--g-finish', 'glossy') === 'flat'; // flat finish: two solid shapes, no shading
  const c = TONE_COLOR[tone];
  const facets: Array<[string, string]> = flat
    ? [
        ['6,24 18,10 46,10 58,24', lighten(c, 28)],
        ['6,24 58,24 32,56', c],
      ]
    : [
    ['6,24 18,10 26,24', lighten(c, 35)],
    ['18,10 32,10 26,24', lighten(c, 55)],
    ['32,10 46,10 38,24', lighten(c, 40)],
    ['26,24 32,10 38,24', lighten(c, 70)],
    ['46,10 58,24 38,24', lighten(c, 18)],
    ['6,24 26,24 32,56', c],
    ['26,24 38,24 32,56', darken(c, 12)],
    ['38,24 58,24 32,56', darken(c, 38)],
  ];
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
        <radialGradient id={`${id}-shine`} cx="35%" cy="25%" r="50%">
          <stop offset="0" stopColor="white" stopOpacity=".6" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
      </defs>
      {facets.map(([points, fill], i) => (
        <polygon key={i} points={points} style={{ fill }} stroke={flat ? 'none' : 'oklch(0 0 0 / .25)'} strokeWidth=".6" strokeLinejoin="round" />
      ))}
      {flat ? null : <ellipse cx="24" cy="18" rx="14" ry="9" fill={`url(#${id}-shine)`} />}
    </svg>
  );
  return (
    <GameAsset
      slot="gem"
      data={{ tone, size }}
      className={cn('g-drop', className)}
      style={{ width: size, height: size }}
      fallback={svg}
    />
  );
}
