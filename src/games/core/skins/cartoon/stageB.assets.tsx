/**
 * Cartoon art for the "stage B" games: mines, tower and keno.
 * Exported as a plain asset map; the lead registers it with the cartoon skin.
 *
 * Conventions: every piece is an inline SVG that fills its slot box. Thick ink
 * outlines, flat saturated fills, colours taken from the skin palette.
 */
import type { GameAssetMap, GameAssetRenderProps } from '../../skin';

const INK = '#1a1a1a';

/** mines-tile-hidden: square art on the unrevealed tile face (a bevel and a "?" star). */
function MinesTileHidden({ className, style }: GameAssetRenderProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} style={style} aria-hidden preserveAspectRatio="xMidYMid meet">
      <rect x="9" y="9" width="46" height="46" rx="9" fill="color-mix(in oklab, var(--g-primary) 55%, white)" stroke={INK} strokeWidth="3.5" />
      <path d="m14 20 6-6" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" opacity=".85" />
      <path
        d="m32 17 4.4 9.2 10 1.2-7.4 6.9 2 10-9-5-9 5 2-10-7.4-6.9 10-1.2z"
        fill="var(--g-gold)"
        stroke={INK}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="28" cy="31" r="1.7" fill={INK} />
      <circle cx="36" cy="31" r="1.7" fill={INK} />
      <path d="M28.5 36q3.5 3 7 0" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** mines-shockwave: a spiky comic burst that expands from a detonated tile. */
function MinesShockwave({ className, style }: GameAssetRenderProps) {
  const pts: string[] = [];
  for (let i = 0; i < 16; i += 1) {
    const a = (Math.PI * 2 * i) / 16;
    const r = i % 2 === 0 ? 30 : 20;
    pts.push(`${(32 + Math.cos(a) * r).toFixed(1)},${(32 + Math.sin(a) * r).toFixed(1)}`);
  }
  return (
    <svg viewBox="0 0 64 64" className={className} style={style} aria-hidden>
      <polygon points={pts.join(' ')} fill="none" stroke="var(--g-danger)" strokeWidth="4" strokeLinejoin="round" />
      <polygon points={pts.join(' ')} fill="none" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

/** tower-step-hidden: a little chevron stack inviting the next step. */
function TowerStepHidden({ className, style, data }: GameAssetRenderProps) {
  const active = Boolean(data?.active);
  return (
    <svg viewBox="0 0 64 40" className={className} style={style} aria-hidden preserveAspectRatio="xMidYMid meet">
      <path
        d="M20 24 32 12l12 12"
        fill="none"
        stroke={INK}
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={active ? 1 : 0.35}
      />
      <path
        d="M20 24 32 12l12 12"
        fill="none"
        stroke={active ? 'var(--g-gold)' : '#fff'}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={active ? 1 : 0.5}
      />
    </svg>
  );
}

/** tower-multiplier-pill: a stretchy outlined pill behind the row multiplier (any aspect). */
function TowerMultiplierPill({ className, style, data }: GameAssetRenderProps) {
  const active = Boolean(data?.active);
  const cleared = Boolean(data?.cleared);
  const fill = active
    ? 'var(--g-gold)'
    : cleared
      ? 'color-mix(in oklab, var(--g-success) 70%, white)'
      : 'color-mix(in oklab, var(--g-surface-3) 80%, white)';
  return (
    <svg viewBox="0 0 64 32" className={className} style={style} aria-hidden preserveAspectRatio="none">
      <rect
        x="2.5"
        y="2.5"
        width="59"
        height="27"
        rx="13.5"
        fill={fill}
        stroke={INK}
        strokeWidth="3"
        vectorEffect="non-scaling-stroke"
      />
      <path d="M12 9q10-3 20-3" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity=".7" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** tower-trap: a grumpy spiky trap, shown where a mine was. */
function TowerTrap({ className, style, data }: GameAssetRenderProps) {
  const lit = Boolean(data?.lit);
  return (
    <svg viewBox="0 0 64 64" className={className} style={style} aria-hidden>
      <path
        d="M6 54 14 22l9 14 9-24 9 24 9-14 8 32z"
        fill="var(--g-danger)"
        stroke={INK}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M12 54h40" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <circle cx="25" cy="42" r="3.4" fill="#fff" stroke={INK} strokeWidth="2" />
      <circle cx="39" cy="42" r="3.4" fill="#fff" stroke={INK} strokeWidth="2" />
      <circle cx="25.8" cy="42.6" r="1.4" fill={INK} />
      <circle cx="38.2" cy="42.6" r="1.4" fill={INK} />
      <path d="M22 36l7 3M42 36l-7 3" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      {lit ? <path d="m52 8 2 5 5 1-4 3 1 5-4-3-5 2 2-5-3-4 5 0z" fill="var(--g-gold)" stroke={INK} strokeWidth="2" strokeLinejoin="round" /> : null}
    </svg>
  );
}

/** keno-ball: a glossy lottery ball filling the cell; the number is drawn on top by the game. */
function KenoBall({ className, style }: GameAssetRenderProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} style={style} aria-hidden preserveAspectRatio="xMidYMid meet">
      <circle cx="32" cy="32" r="25" fill="var(--g-info)" stroke={INK} strokeWidth="4" />
      <circle cx="32" cy="33" r="14" fill="#fff" stroke={INK} strokeWidth="2.5" />
      <path d="M17 22q4-8 12-9" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".85" />
    </svg>
  );
}

/** keno-hit: a happy gold star (replaces the gem on a matched number). */
function KenoHit({ className, style }: GameAssetRenderProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} style={style} aria-hidden>
      <path
        d="m32 5 8.3 17.4 19 2.3-14 13 3.7 18.9L32 47.4 15 56.6l3.7-18.9-14-13 19-2.3z"
        fill="var(--g-gold)"
        stroke={INK}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <circle cx="26" cy="30" r="2.4" fill={INK} />
      <circle cx="38" cy="30" r="2.4" fill={INK} />
      <path d="M26 37q6 5 12 0" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

/** keno-miss-mark: a bold cross over a picked number that was not drawn. */
function KenoMissMark({ className, style }: GameAssetRenderProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} style={style} aria-hidden preserveAspectRatio="xMidYMid meet">
      <path d="M16 16 48 48M48 16 16 48" stroke={INK} strokeWidth="11" strokeLinecap="round" />
      <path d="M16 16 48 48M48 16 16 48" stroke="var(--g-danger)" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

export const stageBAssets: Partial<GameAssetMap> = {
  'mines-tile-hidden': MinesTileHidden,
  'mines-shockwave': MinesShockwave,
  'tower-step-hidden': TowerStepHidden,
  'tower-multiplier-pill': TowerMultiplierPill,
  'tower-trap': TowerTrap,
  'keno-ball': KenoBall,
  'keno-hit': KenoHit,
  'keno-miss-mark': KenoMissMark,
};
