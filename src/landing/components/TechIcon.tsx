import type { ReactNode } from 'react';
import { Shapes, SwatchBook, ShieldCheck } from 'lucide-react';

import type { StackIconKey } from '../data/catalog';

const GLYPHS: Record<StackIconKey, ReactNode> = {
  react: (
    <g fill="none" stroke="currentColor" strokeWidth="1.6">
      <ellipse cx="12" cy="12" rx="10" ry="4" />
      <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" />
      <circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none" />
    </g>
  ),
  typescript: (
    <g fill="currentColor">
      <path
        d="M3 3h18v18H3z"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path d="M6.2 11h6v1.5H10v6.2H8.4v-6.2H6.2z" />
      <path d="M17.6 12.2c-.4-.3-.9-.5-1.5-.5-.7 0-1.1.3-1.1.8 0 1.2 3.1.9 3.1 3.1 0 1.4-1.2 2.1-2.6 2.1-.8 0-1.6-.2-2.2-.7l.7-1.2c.5.4 1.1.6 1.6.6.6 0 1-.2 1-.7 0-1.2-3.1-.8-3.1-3.1 0-1.2 1-2 2.4-2 .7 0 1.4.2 1.9.5z" />
    </g>
  ),
  vite: (
    <g fill="currentColor">
      <path d="M13.5 2 5 13.2h5.3L9 22l9.5-12.2h-5.6z" />
    </g>
  ),
  tailwind: (
    <g fill="currentColor">
      <path d="M12 6c-2.7 0-4.4 1.3-5 4 1-1.3 2.2-1.8 3.5-1.5.8.2 1.3.7 1.9 1.3.9.9 2 2 4.1 2 2.7 0 4.4-1.3 5-4-1 1.3-2.200 1.800-3.500 1.500-.8-.2-1.300-.7-1.900-1.300C15.100 7.100 14.100 6 12 6zM7 12c-2.700 0-4.400 1.300-5 4 1-1.300 2.200-1.800 3.500-1.500.8.2 1.300.7 1.900 1.300C8.300 16.700 9.400 17.800 11.500 17.800c2.700 0 4.400-1.300 5-4-1 1.300-2.200 1.800-3.500 1.500-.8-.2-1.300-.7-1.900-1.300C10.100 12.900 9.100 12 7 12z" />
    </g>
  ),
  zustand: (
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
      <path d="M12 3 3 7.500l9 4.500 9-4.500z" fill="currentColor" fillOpacity="0.35" />
      <path d="m3 12 9 4.500 9-4.500" />
      <path d="m3 16.500 9 4.500 9-4.500" />
    </g>
  ),
  framer: (
    <g fill="currentColor">
      <path d="M5 2h14v7h-7zM5 9h7l7 7H5zM5 16h7v6z" />
    </g>
  ),
  radix: (
    <g fill="currentColor">
      <path d="M8 21v-5.500a4 4 0 1 0 0-8z" />
      <rect x="8" y="3" width="3.800" height="4" rx="1.900" />
      <circle cx="16" cy="19" r="2.200" />
    </g>
  ),
  lucide: null,
  cva: null,
  yup: null,
};

const LUCIDE_GLYPHS: Partial<Record<StackIconKey, ReactNode>> = {
  lucide: <Shapes className="size-full" strokeWidth={2} />,
  cva: <SwatchBook className="size-full" strokeWidth={2} />,
  yup: <ShieldCheck className="size-full" strokeWidth={2} />,
};

interface TechIconProps {
  icon: StackIconKey;
  /** Brand colour; light and dark faces are mixed from it. */
  color: string;
  className?: string;
}

/**
 * Isometric "3D" tile: a rotated slab built from stacked, offset faces on the
 * Z axis, a coloured top face with a bevel, and a soft shadow underneath.
 * It straightens and lifts when its parent (`group`) is hovered.
 */
export function TechIcon({ icon, color, className = '' }: TechIconProps) {
  const light = `color-mix(in oklab, ${color} 62%, white)`;
  const dark = `color-mix(in oklab, ${color} 55%, black)`;
  const glyph = LUCIDE_GLYPHS[icon] ?? (
    <svg viewBox="0 0 24 24" className="size-full" aria-hidden>
      {GLYPHS[icon]}
    </svg>
  );

  return (
    <span
      aria-hidden
      className={`relative inline-block size-12 shrink-0 [perspective:260px] ${className}`}
    >
      <span
        className="absolute inset-0 transition-transform duration-300 ease-out [transform-style:preserve-3d] [transform:rotateX(38deg)_rotateZ(-28deg)] group-hover:[transform:rotateX(14deg)_rotateZ(-8deg)_translateY(-3px)]"
      >
        {/* soft contact shadow */}
        <span
          className="absolute inset-0 rounded-xl bg-black/70 blur-md"
          style={{ transform: 'translateZ(-22px) scale(.92)' }}
        />
        {/* extruded side: a few darker slabs stepping back along Z */}
        {[-3, -6, -9, -12].map((z) => (
          <span
            key={z}
            className="absolute inset-0 rounded-xl"
            style={{ background: dark, transform: `translateZ(${z}px)` }}
          />
        ))}
        {/* beveled top face */}
        <span
          className="absolute inset-0 flex items-center justify-center rounded-xl text-white"
          style={{
            background: `linear-gradient(145deg, ${light}, ${color} 55%, ${dark})`,
            boxShadow:
              'inset 0 1px 0 rgb(255 255 255 / .55), inset 0 -2px 3px rgb(0 0 0 / .3), 0 0 0 1px rgb(0 0 0 / .25)',
            transform: 'translateZ(0)',
          }}
        >
          <span className="block size-[58%] drop-shadow-[0_2px_2px_rgb(0_0_0/.35)]">
            {glyph}
          </span>
        </span>
      </span>
    </span>
  );
}
