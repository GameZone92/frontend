import { useState } from 'react';
import type { CSSProperties, SVGProps } from 'react';

import HammerSvg from '../../../assets/games/Moles/HammerSvg';

export function UsdtTokenIcon({ className = 'size-4', ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden {...props}>
      <circle cx="16" cy="16" r="16" fill="#26A17B" />
      <path
        d="M17.8 15.6c-.1 0-.7.1-1.8.1-1 0-1.7-.1-1.8-.1v-2h8.5V10H9.3v3.7h8.5v2c-.2 0-.9-.1-1.8-.1-1.2 0-1.8.1-1.8.1-4.7.3-8.2 1.5-8.2 2.9s3.5 2.6 8.2 2.9v6.4h3.8v-6.4c4.7-.3 8.2-1.5 8.2-2.9 0-1.4-3.5-2.6-8.2-2.9zm0 4.5v-.1c-.3 0-1.1.1-1.8.1s-1.6-.1-1.8-.1v.1c-3.9.2-6.8-.7-7.1-1.8.3-1.1 3.2-2 7.1-2.2v2.2c.3 0 1.1.1 1.8.1s1.6-.1 1.8-.1v-2.2c3.9.2 6.8 1.1 7.1 2.2-.3 1.1-3.2 2-7.1 2.2z"
        fill="#ffffff"
      />
    </svg>
  );
}

export function HoleSvg() {
  return (
    <svg
      viewBox="0 0 138 142"
      className="g-moles-hole-svg"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <g id="Group">
        <path
          id="Vector"
          d="M69 142C107.108 142 138 111.108 138 73C138 34.8924 107.108 4 69 4C30.8924 4 0 34.8924 0 73C0 111.108 30.8924 142 69 142Z"
          fill="#292D2E"
        />
        <path
          id="Vector_2"
          d="M69 126C103.794 126 132 97.7939 132 63C132 28.2061 103.794 0 69 0C34.2061 0 6 28.2061 6 63C6 97.7939 34.2061 126 69 126Z"
          fill="#42494A"
        />
        <path
          id="Vector_3"
          d="M69 109C94.4051 109 115 88.4051 115 63C115 37.5949 94.4051 17 69 17C43.5949 17 23 37.5949 23 63C23 88.4051 43.5949 109 69 109Z"
          fill="#292D2E"
        />
      </g>
    </svg>
  );
}

/**
 * Hole-shaped clip (bounding-box units of the 138x142 hole): everything above
 * the opening's centre line plus the lower half of the opening itself (the
 * r=46 circle at 69,63 in HoleSvg), so moles rise out of and sink back into the
 * dark opening instead of sliding over the rim.
 */
export function MoleHoleClipDefs() {
  return (
    <svg width="0" height="0" className="g-moles-clip-defs" aria-hidden focusable="false">
      <defs>
        <clipPath id="g-moles-hole-clip" clipPathUnits="objectBoundingBox">
          <path d="M-5 -5 H6 V0.4437 H0.8333 A0.3333 0.3239 0 0 1 0.1667 0.4437 H-5 Z" />
        </clipPath>
      </defs>
    </svg>
  );
}

// Aliases for backwards compatibility
export const MoleHoleBack = HoleSvg;
export function MoleHoleFront({ clipId: _clipId }: { clipId?: string }) {
  return null;
}

export function MoleCharacter({
  className = '',
  isHit = false,
  isLaughing = false,
  isIdle = false,
  isSinking = false,
  isCelebrating = false,
  animationDelay = '0s',
}: {
  className?: string;
  isHit?: boolean;
  isLaughing?: boolean;
  isIdle?: boolean;
  isSinking?: boolean;
  isCelebrating?: boolean;
  animationDelay?: string;
}) {
  const stateClass = isHit
    ? 'is-hit'
    : isCelebrating
      ? 'is-celebrating'
      : isLaughing
        ? 'is-laughing'
        : isIdle
          ? 'is-idle'
          : isSinking
            ? 'is-sinking'
            : 'is-emerging';

  // Laughing/hit states chain several animations with their own delays, so only
  // override the delay when one is explicitly requested (idle stagger).
  return (
    <div
      className={`g-moles-mole-wrapper ${stateClass} ${className}`}
      style={animationDelay !== '0s' ? { animationDelay } : undefined}
      aria-hidden
    >
      <svg
        viewBox="159 194.5 82 115"
        className="g-moles-mole-svg"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Volumetric 3D Gradient for GameZone Violet Body */}
          <linearGradient id="winpeerMoleBody" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#A855F7" />
            <stop offset="42%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#6D28D9" />
          </linearGradient>

          {/* Soft Pearlescent Lavender Belly */}
          <linearGradient id="winpeerMoleBelly" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F5F0FF" />
            <stop offset="100%" stopColor="#DDD6FE" />
          </linearGradient>

          {/* Radiant GameZone Neon Green Cheek Blush */}
          <radialGradient id="winpeerMoleCheek" cx="45%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#6EE7B7" />
            <stop offset="65%" stopColor="#18F396" />
            <stop offset="100%" stopColor="#10B981" />
          </radialGradient>

          {/* Deep Grape Snout Gradient */}
          <linearGradient id="winpeerMoleSnout" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#351868" />
            <stop offset="100%" stopColor="#220E45" />
          </linearGradient>
        </defs>

        {/* Whole mole: breathes (compresses from its bottom) as one piece while idle */}
        <g className="g-moles-breath">
          <g className="g-moles-body">
            {/* Mole Body: GameZone Brand Electric Violet with volumetric lighting */}
            <g transform="translate(200, 250)">
              <path
                fill="url(#winpeerMoleBody)"
                d="M40,18.974 C40,41.08 22.09,59 0,59 C-22.09,59 -40,41.08 -40,18.974 C-40,18.974 -40.145,-14.312 -40.145,-14.312 C-40.145,-36.418 -22.236,-54.338 -0.145,-54.338 C21.945,-54.338 39.854,-36.418 39.854,-14.312 C39.854,-14.312 40,18.974 40,18.974z"
              />
            </g>
          </g>

          {/* Belly: Cute soft lavender underbelly */}
          <g className="g-moles-belly">
            <g transform="translate(200, 287.5) scale(1, 0.94)">
              <path
                fill="url(#winpeerMoleBelly)"
                d="M0,-14.062 C12.151,-14.062 22.016,-7.761 22.016,0 C22.016,7.761 12.151,14.062 0,14.062 C-12.151,14.062 -22.016,7.761 -22.016,0 C-22.016,-7.761 -12.151,-14.062 0,-14.062z"
              />
            </g>
          </g>

          {/* White forehead patch (highlight): slides with the face */}
          <g className="g-moles-face">
            <g transform="translate(200, 205.775)">
              {/* Pinkish-red bump ring around the patch where the hammer landed */}
              {isHit ? <ellipse className="g-moles-bump" cx="0" cy="0" rx="19" ry="9.5" fill="#F43F5E" /> : null}
              <path
                fill="#FFFFFF"
                fillOpacity="0.95"
                d="M0,-5.775 C7.386,-5.775 13.382,-3.187 13.382,0 C13.382,3.187 7.386,5.775 0,5.775 C-7.386,5.775 -13.382,3.187 -13.382,0 C-13.382,-3.187 -7.386,-5.775 0,-5.775z"
              />
            </g>
          </g>

          {/* Face features: slide down/up together while idle chuckling.
              Inner group lifts the face 5 units to match Stake's proportions. */}
          <g className="g-moles-face">
            <g transform="translate(0 -5)">
              {/* Eyes: deep expressive dark violet/navy + cute white twinkle highlights */}
              <circle className="g-moles-eye g-moles-eye-left" cx="186.73" cy="227.55" r="6.6" fill="#14092A" />
              <circle cx="188.8" cy="225.5" r="2.1" fill="#FFFFFF" pointerEvents="none" />

              <circle className="g-moles-eye g-moles-eye-right" cx="213.27" cy="227.55" r="6.6" fill="#14092A" />
              <circle cx="215.3" cy="225.5" r="2.1" fill="#FFFFFF" pointerEvents="none" />

              {/* Snout / Muzzle base (Deep grape slate) */}
              <g transform="translate(200, 250.95) scale(0.922, 1.07)">
                <path
                  fill="url(#winpeerMoleSnout)"
                  d="M0,-11.736 C7.386,-11.736 13.382,-6.477 13.382,0 C13.382,6.477 7.386,11.736 0,11.736 C-7.386,11.736 -13.382,6.477 -13.382,0 C-13.382,-6.477 -7.386,-11.736 0,-11.736z"
                />
              </g>

              {/* Open mouth: drops open below the tooth when laughing, hurt or cheering */}
              {isLaughing || isHit || isCelebrating ? (
                <ellipse className="g-moles-laugh-mouth" cx="200" cy="257" rx="7.5" ry="11" fill="#14092A" />
              ) : null}

              {/* Upper Nose */}
              <g transform="translate(200, 237.65)">
                <path
                  fill="url(#winpeerMoleSnout)"
                  d="M0,-8.547 C7.386,-8.547 13.382,-4.717 13.382,0 C13.382,4.717 7.386,8.547 0,8.547 C-7.386,8.547 -13.382,4.717 -13.382,0 C-13.382,-4.717 -7.386,-8.547 0,-8.547z"
                />
              </g>

              {/* Bucktooth (White #FFFFFF with subtle center line) */}
              <g transform="translate(200, 250.11)">
                <path
                  fill="#FFFFFF"
                  d="M2.994,6.694 L-2.994,6.694 C-3.893,6.694 -4.621,5.965 -4.621,5.067 L-4.621,-6.694 L4.621,-6.694 L4.621,5.067 C4.621,5.965 3.893,6.694 2.994,6.694z"
                />
                <line x1="0" y1="-2" x2="0" y2="6.5" stroke="#351868" strokeWidth="0.75" opacity="0.35" />
              </g>

              {/* Cheeks: GameZone Neon Green with radiant depth (#18F396) */}
              <circle cx="191.72" cy="243.65" r="9.7" fill="url(#winpeerMoleCheek)" />
              <circle cx="208.28" cy="243.65" r="9.7" fill="url(#winpeerMoleCheek)" />
            </g>
          </g>
        </g>
      </svg>

      {/* Cashout: gold coins burst out of the cheering mole's head */}
    </div>
  );
}

// Coins burst just as the mole pops up, 150ms into its 1s hop: in the reference
// GIF they sit on its head at 200ms, are flying out and fading by 400ms, and
// are gone by 600ms.
const COIN_START_MS = 150;

// Coin burst, as in the reference GIF: round coins appear bunched on the head
// and shoot out all round it (up, both sides, and down past its shoulders),
// leaving out only straight down where its body is. The 240deg spread (screen
// angles, y down) is split into even slices, twisted a little at random each
// burst, with one coin per slice at a random angle, distance, size and start.
const COIN_COUNT = 6;
const COIN_SPREAD_FROM = 150;
const COIN_SPREAD = 240;

interface Coin {
  dx: number;
  dy: number;
  size: number;
  delay: number;
}

function makeCoinBurst(random = Math.random): Coin[] {
  const slice = COIN_SPREAD / COIN_COUNT;
  const twist = (random() - 0.5) * 30;
  return Array.from({ length: COIN_COUNT }, (_, index) => {
    const degrees = COIN_SPREAD_FROM + twist + slice * (index + 0.2 + random() * 0.6);
    const angle = (degrees * Math.PI) / 180;
    const distance = 92 + random() * 30;
    return {
      dx: Math.round(Math.cos(angle) * distance),
      // A flattened oval: coins fly well clear of the mole's sides, while a
      // top-row mole's highest coins stay below the top bar
      dy: Math.round(Math.sin(angle) * distance * 0.52),
      size: Math.round(20 + random() * 6),
      delay: Math.round(random() * 40),
    };
  });
}

/**
 * A fresh random burst every time a mole pops up to celebrate. Rendered in the
 * hole outside the mole's hole-shaped clip, so coins can fly below it too.
 */
export function CoinBurst() {
  const [coins] = useState(() => makeCoinBurst());
  return (
    <div className="g-moles-coins">
      {coins.map((coin, index) => (
        <span
          key={index}
          className="g-moles-coin"
          style={
            {
              // In design pixels (--u), so the burst scales with the board
              '--dx': `calc(${coin.dx} * var(--u))`,
              '--dy': `calc(${coin.dy} * var(--u))`,
              '--size': `calc(${coin.size} * var(--u))`,
              animationDelay: `${COIN_START_MS + coin.delay}ms`,
            } as CSSProperties
          }
        >
          <span className="g-moles-coin-face" />
        </span>
      ))}
    </div>
  );
}

export function HammerMallet({ className = '', isWhacking = false }: { className?: string; isWhacking?: boolean }) {
  return (
    <div className={`g-moles-hammer-wrapper ${isWhacking ? 'is-swinging' : ''} ${className}`} aria-hidden>
      <HammerSvg className="g-moles-hammer-svg" />
    </div>
  );
}

export interface MiniMapProps {
  pickedHole: number;
  outcome: 'win' | 'loss';
  moleHoles?: number[];
  isDimmed?: boolean;
  isCashedOut?: boolean;
}

/**
 * One pick of the current round as a 7-dot mini-map (2 - 3 - 2 layout), as on
 * Stake: white dots where the moles were, the picked hole green on a hit or red
 * on a miss, empty holes dark.
 *   o   o
 * o   o   o
 *   o   o
 */
export function MiniMapBadge({
  pickedHole,
  outcome,
  moleHoles = [],
  isDimmed = false,
  isCashedOut = false,
}: MiniMapProps) {
  // Dot coordinates matching 7-hole hexagon layout:
  // 0: row 1, col 2 | 1: row 1, col 4
  // 2: row 2, col 1 | 3: row 2, col 3 | 4: row 2, col 5
  // 5: row 3, col 2 | 6: row 3, col 4
  const dots = [
    { id: 0, x: 34, y: 15 },
    { id: 1, x: 66, y: 15 },
    { id: 2, x: 18, y: 36 },
    { id: 3, x: 50, y: 36 },
    { id: 4, x: 82, y: 36 },
    { id: 5, x: 34, y: 60 },
    { id: 6, x: 66, y: 60 },
  ];

  return (
    <div
      className={`g-moles-minimap-badge ${isDimmed ? 'is-dimmed' : ''} ${isCashedOut ? 'is-cashed-out' : ''}`}
      title={outcome === 'win' ? `Hit at hole ${pickedHole + 1}` : `Missed at hole ${pickedHole + 1}`}
    >
      <svg viewBox="0 0 100 70" className="g-moles-minimap-svg" aria-hidden>
        {dots.map((dot) => {
          const isPicked = dot.id === pickedHole;
          const isMole = moleHoles.includes(dot.id);

          let fill = 'rgba(0, 0, 0, 0.35)'; // empty hole
          if (isPicked) {
            fill = outcome === 'win' ? '#5be788' : '#ed1d49';
          } else if (isMole) {
            fill = '#ffffff';
          }

          return <circle key={dot.id} cx={dot.x} cy={dot.y} r="10" fill={fill} />;
        })}
      </svg>
    </div>
  );
}

