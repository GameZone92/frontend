import type { CSSProperties } from 'react';
import chip1 from '../../../assets/games/jade/assets/images/stones/chip-1.png';
import chip2 from '../../../assets/games/jade/assets/images/stones/chip-2.png';
import laser from '../../../assets/games/jade/assets/images/stones/laser.png';
import ovalAmethyst from '../../../assets/games/jade/assets/images/stones/oval-amethyst.png';
import ovalCap from '../../../assets/games/jade/assets/images/stones/oval-cap.png';
import ovalEmpty from '../../../assets/games/jade/assets/images/stones/oval-empty.png';
import ovalGarnet from '../../../assets/games/jade/assets/images/stones/oval-garnet.png';
import ovalJade from '../../../assets/games/jade/assets/images/stones/oval-jade.png';
import ovalRock from '../../../assets/games/jade/assets/images/stones/oval-rock.png';
import ovalTopaz from '../../../assets/games/jade/assets/images/stones/oval-topaz.png';
import roundAmethyst from '../../../assets/games/jade/assets/images/stones/round-amethyst.png';
import roundCap from '../../../assets/games/jade/assets/images/stones/round-cap.png';
import roundEmpty from '../../../assets/games/jade/assets/images/stones/round-empty.png';
import roundGarnet from '../../../assets/games/jade/assets/images/stones/round-garnet.png';
import roundJade from '../../../assets/games/jade/assets/images/stones/round-jade.png';
import roundRock from '../../../assets/games/jade/assets/images/stones/round-rock.png';
import roundTopaz from '../../../assets/games/jade/assets/images/stones/round-topaz.png';
import smoke from '../../../assets/games/jade/assets/images/stones/smoke.png';
import star from '../../../assets/games/jade/assets/images/stones/star.png';
import { cn } from '../../core';
import type { JadeGem, JadeGrade } from '../types';

interface JadeStoneProps {
  status: 'idle' | 'cutting' | 'revealed';
  gem: JadeGem | null;
  /** Picks the stone's art (any integer), so stones on the belt alternate. */
  seed?: number;
  onCut?: () => void;
  canCut?: boolean;
  /** Shows the find's multiplier over the cut half (a batch tallies its finds above the belt instead). */
  badge?: boolean;
}

/*
 * A rough stone, drawn from sprites cut out of stone_type_1.png (round) and
 * stone_type_2.png (oval). Cutting, a laser slashes across it; cut, its top
 * is knocked off to the right and the cut half stays on the belt: the find's
 * crystal in a rock shell, or dull rock for an empty stone. Layout is inline
 * (the thumbnail and the verifier show stones outside the game's styles);
 * skin.css only animates, and every effect stays hidden without it.
 */

interface StoneArt {
  rock: string;
  /** The top of the stone, knocked off by the cut. */
  cap: string;
  /** The cut half left on the belt, for each find. */
  cut: Record<JadeGrade, string>;
  /** Sprite sizes in px, as cropped. The rock fills the box and sets its aspect. */
  rockW: number;
  rockH: number;
  capW: number;
  cutW: number;
  /** The cut half's offset from the rock's left edge, px. */
  cutX: number;
}

const ART: readonly StoneArt[] = [
  {
    rock: roundRock,
    cap: roundCap,
    cut: {
      stone: roundEmpty,
      garnet: roundGarnet,
      amethyst: roundAmethyst,
      topaz: roundTopaz,
      jade: roundJade,
    },
    rockW: 602,
    rockH: 394,
    capW: 505,
    cutW: 554,
    cutX: 0,
  },
  {
    rock: ovalRock,
    cap: ovalCap,
    cut: {
      stone: ovalEmpty,
      garnet: ovalGarnet,
      amethyst: ovalAmethyst,
      topaz: ovalTopaz,
      jade: ovalJade,
    },
    rockW: 550,
    rockH: 391,
    capW: 483,
    cutW: 380,
    cutX: 28,
  },
];

/** A sprite `w` px wide, `x` px from the rock's left edge, standing on the box's bottom. */
function place(art: StoneArt, x: number, w: number): CSSProperties {
  return {
    left: `${(x / art.rockW) * 100}%`,
    width: `${(w / art.rockW) * 100}%`,
  };
}

/** Clips an element to a sprite's silhouette. */
function maskTo(src: string): CSSProperties {
  const image = `url("${src}")`;
  return {
    maskImage: image,
    WebkitMaskImage: image,
    maskSize: '100% 100%',
    WebkitMaskSize: '100% 100%',
  };
}

/** Dust thrown up by the cut, drifting off after the cap: centre and width (% of the box), drift (px), delay (ms). */
const SMOKE = [
  [58, 48, 46, 80, -36, 0],
  [72, 62, 54, 120, -14, 60],
  [44, 66, 40, 36, 8, 120],
  [78, 36, 40, 96, -56, 90],
] as const;

/** Rock chips thrown off by the cut: start and width (% of the box), angle (0° right, negative up), distance (px). */
const CHIPS = [
  [52, 46, 6, -150, 110],
  [56, 42, 4.5, -112, 92],
  [60, 44, 7, -62, 124],
  [64, 50, 5, -28, 140],
  [50, 52, 3.5, -88, 132],
  [58, 56, 5, 12, 104],
] as const;

/** Sparks off the laser, along its line: start (% of the box), angle, distance (px), delay (ms). */
const SPARKS = [
  [34, 67, -150, 52, 0],
  [38, 62, -118, 72, 40],
  [42, 58, -60, 62, 20],
  [46, 54, -100, 92, 60],
  [50, 50, -30, 82, 0],
  [54, 46, -76, 66, 80],
  [58, 42, -140, 56, 30],
  [62, 37, -14, 72, 50],
  [66, 33, -50, 96, 10],
  [46, 54, 24, 50, 70],
  [54, 46, 158, 46, 90],
  [50, 50, -94, 112, 40],
] as const;

/** Hot glitter settling out of the cut: start (% of the box), sideways drift (px), delay (ms). */
const GLITTER = [
  [36, 40, -14, 60],
  [44, 30, 10, 140],
  [52, 58, -8, 20],
  [58, 34, 16, 200],
  [64, 52, -18, 100],
  [70, 40, 12, 260],
  [40, 62, 6, 180],
  [48, 44, -20, 300],
  [60, 66, 20, 80],
  [68, 28, -6, 220],
] as const;

export function JadeStone({
  status,
  gem,
  seed = 0,
  onCut,
  canCut,
  badge = true,
}: JadeStoneProps) {
  const isCutting = status === 'cutting';
  const isRevealed = status === 'revealed' && gem !== null;
  const hasCrystal = isRevealed && gem.multiplier > 0;
  const art = ART[((seed % ART.length) + ART.length) % ART.length]!;
  const cut = isRevealed ? art.cut[gem.id] : null;

  return (
    <div className="relative flex items-center justify-center select-none">
      <div
        onClick={canCut ? onCut : undefined}
        className={cn(
          'relative w-70 transition-transform duration-300 sm:w-80',
          canCut && 'cursor-pointer hover:scale-[1.02]',
        )}
        style={{ aspectRatio: `${art.rockW} / ${art.rockH}` }}
      >
        {/* Shadow on the belt */}
        <div className="pointer-events-none absolute inset-x-[6%] -bottom-[5%] h-[18%] rounded-full bg-black/60 blur-md" />

        {isRevealed && cut ? (
          <>
            {/* The cut half, left on the belt */}
            <div
              className="absolute bottom-0"
              style={place(art, art.cutX, art.cutW)}
            >
              {hasCrystal ? (
                <div
                  className="g-jade-glow pointer-events-none absolute -inset-[30%] rounded-full blur-2xl"
                  style={{
                    background: `radial-gradient(closest-side, ${gem.glowColor}, transparent)`,
                  }}
                  aria-hidden
                />
              ) : null}
              <img
                src={cut}
                alt=""
                draggable={false}
                className="relative w-full"
              />
              {/* The laser's white heat, fading off the cut face */}
              <div
                className="g-jade-flash pointer-events-none absolute inset-0 opacity-0"
                style={maskTo(cut)}
                aria-hidden
              />
              {hasCrystal ? (
                <>
                  <div
                    className="g-jade-shine pointer-events-none absolute inset-0 overflow-hidden"
                    style={maskTo(cut)}
                    aria-hidden
                  />
                  <img
                    src={star}
                    alt=""
                    draggable={false}
                    className="g-jade-star pointer-events-none absolute top-[14%] left-[64%] w-[14%] opacity-0"
                  />
                </>
              ) : null}
              {badge ? (
                <span
                  className="g-jade-badge absolute -top-4 left-1/2 z-30 -translate-x-1/2 rounded-full px-3.5 py-1 font-mono text-sm font-black shadow-lg"
                  style={{
                    background: hasCrystal ? gem.color : '#3b4350',
                    color: hasCrystal ? '#111317' : '#cbd5e1',
                  }}
                >
                  {gem.multiplier.toFixed(2)}×
                </span>
              ) : null}
            </div>

            {/* The top of the stone, knocked off to the right */}
            <img
              src={art.cap}
              alt=""
              draggable={false}
              className="g-jade-cap pointer-events-none absolute bottom-0 opacity-0"
              style={place(art, art.rockW - art.capW, art.capW)}
            />

            {/* Dust, chips, sparks and glitter thrown off by the cut */}
            <div
              className="pointer-events-none absolute inset-0 z-20"
              aria-hidden
            >
              {SMOKE.map(([x, y, w, dx, dy, delay], i) => (
                <img
                  key={`smoke-${i}`}
                  src={smoke}
                  alt=""
                  draggable={false}
                  className="g-jade-smoke absolute -translate-x-1/2 -translate-y-1/2 opacity-0"
                  style={
                    {
                      left: `${x}%`,
                      top: `${y}%`,
                      width: `${w}%`,
                      animationDelay: `${delay}ms`,
                      '--dx': `${dx}px`,
                      '--dy': `${dy}px`,
                    } as CSSProperties
                  }
                />
              ))}
              {CHIPS.map(([x, y, w, a, r], i) => {
                const rad = (a * Math.PI) / 180;
                return (
                  <img
                    key={`chip-${i}`}
                    src={i % 2 ? chip2 : chip1}
                    alt=""
                    draggable={false}
                    className="g-jade-chip absolute opacity-0"
                    style={
                      {
                        left: `${x}%`,
                        top: `${y}%`,
                        width: `${w}%`,
                        '--dx': `${(Math.cos(rad) * r).toFixed(1)}px`,
                        '--dy': `${(Math.sin(rad) * r).toFixed(1)}px`,
                        '--spin': `${i % 2 ? -260 : 220}deg`,
                      } as CSSProperties
                    }
                  />
                );
              })}
              {SPARKS.map(([x, y, a, r, delay], i) => (
                <span
                  key={`spark-${i}`}
                  className="g-jade-spark absolute opacity-0"
                  style={
                    {
                      left: `${x}%`,
                      top: `${y}%`,
                      animationDelay: `${delay}ms`,
                      '--a': `${a}deg`,
                      '--r': `${r}px`,
                    } as CSSProperties
                  }
                />
              ))}
              {GLITTER.map(([x, y, dx, delay], i) => (
                <span
                  key={`glitter-${i}`}
                  className="g-jade-glitter absolute opacity-0"
                  style={
                    {
                      left: `${x}%`,
                      top: `${y}%`,
                      animationDelay: `${delay}ms`,
                      '--dx': `${dx}px`,
                    } as CSSProperties
                  }
                />
              ))}
            </div>
          </>
        ) : (
          <img
            src={art.rock}
            alt=""
            draggable={false}
            className={cn(
              'absolute bottom-0 left-0 w-full',
              isCutting && 'g-jade-vibrating',
            )}
          />
        )}

        {/* The laser slashes across while cutting, then burns out once cut */}
        {isCutting || isRevealed ? (
          <div
            className="pointer-events-none absolute inset-0 z-30"
            aria-hidden
          >
            <img
              src={laser}
              alt=""
              draggable={false}
              className={cn(
                'g-jade-laser max-w-none opacity-0',
                isRevealed && 'is-out',
              )}
            />
            <img
              src={laser}
              alt=""
              draggable={false}
              className={cn(
                'g-jade-laser is-echo max-w-none opacity-0',
                isRevealed && 'is-out',
              )}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
