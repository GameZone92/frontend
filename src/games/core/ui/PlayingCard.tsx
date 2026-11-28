import * as React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '../lib/cn';
import { GameAsset, useGameAsset, useSkinNumber, useSkinVar } from '../skin';

/**
 * Playing card art shared by the card games (baccarat, blackjack, hi-lo, video
 * poker). Faces are illustrations: a paper card with crisp ink, red suits, a
 * hairline inner border, a gloss sheen and a visible thickness edge. Backs carry
 * an accent-tinted diamond lattice with a centre emblem.
 *
 * All inner measurements use container query units (`cqw`) so one design scales
 * across every size. Games map their own card types to `rank` + `suit`.
 *
 * Exports:
 * - `PlayingCardFace`, `PlayingCardBack`: static art (unchanged API).
 * - `FlipCard3D`: both sides on a Y-axis hinge with perspective. It can be dealt
 *   in (slide + rotate + settle) and flipped face-up with a short lift.
 *
 * Skinning (see core/skins/SKINNING.md). Asset slots (the drawing below is the
 * fallback), checked in this order on a face:
 * - `card-face-<rank>-<suit>`: the whole face (art 5:7, e.g. 500x700;
 *   `card-face-K-spades`, `card-face-10-hearts`, `card-face-A-clubs`).
 * - `card-court-J|Q|K`: fills the framed panel of a court card (art ~1:2, e.g.
 *   300x600), data `{ suit, size, rank }`.
 * - `card-suit-spades|hearts|diamonds|clubs`: square glyph used for the corner
 *   indices, the pips and the big centre suit, data `{ suit, size }`.
 * - `card-back`: the whole back (art 5:7, e.g. 500x700). Shadow and gloss stay.
 * Variables: `--g-card-paper --g-card-ink --g-card-red --g-card-edge
 * --g-card-font --g-card-back-shade --g-tex-card-face --g-tex-card-back` and the shared dials
 * (`--g-edge-scale --g-shadow --g-gloss --g-light --g-radius-scale
 * --g-depth-scale --g-outline-w --g-outline-c --g-finish`).
 * `--g-flip-mode`: `flip` (3D rotateY, `--g-perspective`) or `fade` (cross-fade).
 */

export type PlayingCardSuit = 'spades' | 'hearts' | 'diamonds' | 'clubs';

const SUIT_SYMBOL: Record<PlayingCardSuit, string> = {
  spades: '♠',
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
};

const isRed = (suit: PlayingCardSuit) => suit === 'hearts' || suit === 'diamonds';

/** Card art colours, local to the card (overridable with the `--g-card-*` tokens). */
const CARD_ART =
  '[--pc-paper:var(--g-card-paper,var(--paper,oklch(0.985_0.004_90)))] [--pc-edge:var(--g-card-edge,oklch(0.7_0.012_260))] [--pc-red:var(--g-card-red,oklch(0.57_0.23_25))] [--pc-ink:var(--g-card-ink,oklch(0.2_0.015_260))]';

/** Thickness edge + drop shadow + ink outline, all scaled by the skin dials. */
const CARD_SHADOW =
  'shadow-[calc(1px*var(--g-edge-scale,1))_calc(2px*var(--g-edge-scale,1))_0_var(--pc-edge),3px_9px_14px_oklch(0_0_0/calc(0.42*var(--g-shadow,1))),0_0_0_var(--g-outline-w,0px)_var(--g-outline-c,transparent)]';

const playingCardVariants = cva(
  `${CARD_ART} ${CARD_SHADOW} relative shrink-0 select-none overflow-hidden transition-[box-shadow,opacity,translate,filter] duration-200`,
  {
    variants: {
      size: {
        /** Run-trail mini card (hi-lo): rank and suit stacked, no corners. */
        xs: 'h-14 w-10 rounded-[calc(var(--radius-md,0.375rem)*var(--g-radius-scale,1))]',
        /** Small hand card (hi-lo sm). */
        sm: 'h-20 w-14 rounded-[calc(var(--radius-lg,0.5rem)*var(--g-radius-scale,1))] frame-sm:h-24 frame-sm:w-16',
        /** Table hand card (baccarat, blackjack). */
        md: 'h-24 w-[68px] rounded-[calc(var(--radius-lg,0.5rem)*var(--g-radius-scale,1))] frame-sm:h-28 frame-sm:w-20',
        /** Video poker hand card. */
        lg: 'h-[96px] w-[68px] rounded-[calc(var(--radius-lg,0.5rem)*var(--g-radius-scale,1))] frame-sm:h-36 frame-sm:w-[103px] frame-sm:rounded-[calc(10px*var(--g-radius-scale,1))]',
        /**
         * Video poker hand card: fills its slot's width (5:7), so five always fit
         * across, even on a 320px phone. The slot sets the size (cap it with a max-width).
         */
        hand: 'aspect-[5/7] w-full rounded-[calc(var(--radius-md,0.375rem)*var(--g-radius-scale,1))] frame-sm:rounded-[calc(10px*var(--g-radius-scale,1))]',
        /** Hero card (hi-lo current card). */
        xl: 'h-52 w-36 rounded-[calc(10px*var(--g-radius-scale,1))] frame-sm:h-72 frame-sm:w-[206px] frame-sm:rounded-[calc(var(--radius-xl,0.75rem)*var(--g-radius-scale,1))]',
      },
      state: {
        none: '',
        /** Held card (video poker): lifted, ringed. */
        held: 'translate-y-[calc(-0.75rem*var(--g-depth-scale,1))] ring-[3px] ring-(--g-gold)',
        /** Winning / correct card. */
        win: 'ring-[3px] ring-(--g-success)',
        /** Losing / busted card. */
        loss: 'ring-[3px] ring-(--g-danger)',
        /** Highlighted (e.g. natural, paying card). */
        highlight: 'ring-[3px] ring-(--g-gold)',
        /** Skipped / inactive card. */
        dim: 'brightness-[0.68] saturate-50',
      },
    },
    defaultVariants: { size: 'md', state: 'none' },
  },
);

type PlayingCardSize = NonNullable<VariantProps<typeof playingCardVariants>['size']>;

/** Pip layouts: [column 0|1|2, row 0..1]. Rows past 0.5 are drawn upside down. */
const PIPS: Record<string, ReadonlyArray<readonly [number, number]>> = {
  '2': [[1, 0], [1, 1]],
  '3': [[1, 0], [1, 0.5], [1, 1]],
  '4': [[0, 0], [2, 0], [0, 1], [2, 1]],
  '5': [[0, 0], [2, 0], [1, 0.5], [0, 1], [2, 1]],
  '6': [[0, 0], [2, 0], [0, 0.5], [2, 0.5], [0, 1], [2, 1]],
  '7': [[0, 0], [2, 0], [1, 0.25], [0, 0.5], [2, 0.5], [0, 1], [2, 1]],
  '8': [[0, 0], [2, 0], [1, 0.25], [0, 0.5], [2, 0.5], [1, 0.75], [0, 1], [2, 1]],
  '9': [[0, 0], [2, 0], [0, 1 / 3], [2, 1 / 3], [1, 0.5], [0, 2 / 3], [2, 2 / 3], [0, 1], [2, 1]],
  '10': [[0, 0], [2, 0], [1, 1 / 6], [0, 1 / 3], [2, 1 / 3], [0, 2 / 3], [2, 2 / 3], [1, 5 / 6], [0, 1], [2, 1]],
};

const COURT = new Set(['J', 'Q', 'K']);

/** Which sizes show the full pip layout (smaller sizes use one large suit). */
const PIP_SIZES = new Set<PlayingCardSize>(['md', 'lg', 'hand', 'xl']);

/**
 * One suit glyph. Without suit art it is the plain text symbol (the built-in
 * drawing); with `card-suit-<suit>` art it is that art, sized to 1em.
 */
function Suit({
  suit,
  size,
  art,
}: {
  suit: PlayingCardSuit;
  size: PlayingCardSize;
  /** Whether the active skin provides `card-suit-<suit>` (resolved once per card). */
  art: boolean;
}) {
  const sym = SUIT_SYMBOL[suit];
  if (!art) return <>{sym}</>;
  return (
    <GameAsset
      slot={`card-suit-${suit}`}
      data={{ suit, size }}
      className="block size-[0.85em]"
      fallback={sym}
    />
  );
}

export interface PlayingCardFaceProps
  extends
    Omit<React.HTMLAttributes<HTMLDivElement>, 'children'>,
    VariantProps<typeof playingCardVariants> {
  /** Rank label as shown on the card ("A", "10", "K" …). */
  rank: string;
  suit: PlayingCardSuit;
}

/** Front of a playing card. */
const PlayingCardFace = React.forwardRef<HTMLDivElement, PlayingCardFaceProps>(
  ({ rank, suit, size, state, className, style, ...props }, ref) => {
    const s: PlayingCardSize = size ?? 'md';
    const color = isRed(suit) ? 'text-(--pc-red)' : 'text-(--pc-ink)';
    const pips = PIPS[rank];
    const court = COURT.has(rank);
    const showPips = PIP_SIZES.has(s) && pips != null;
    const fullFaceSlot = `card-face-${rank}-${suit}`;
    const hasFullFace = useGameAsset(fullFaceSlot) != null;
    const hasSuitArt = useGameAsset(`card-suit-${suit}`) != null;
    const hasCourtArt = useGameAsset(`card-court-${rank}`) != null;
    const glyph = <Suit suit={suit} size={s} art={hasSuitArt} />;

    return (
      <div
        ref={ref}
        role="img"
        aria-label={`${rank} of ${suit}`}
        className={cn(playingCardVariants({ size, state }), className)}
        style={{
          containerType: 'inline-size',
          backgroundImage:
            'var(--g-tex-card-face, none), linear-gradient(160deg, var(--pc-paper) 0%, color-mix(in oklab, var(--pc-paper) 96.5%, black) 100%)',
          backgroundSize: 'cover, 100% 100%',
          backgroundRepeat: 'no-repeat, no-repeat',
          ...style,
        }}
        {...props}
      >
        {hasFullFace ? (
          <GameAsset
            slot={fullFaceSlot}
            data={{ rank, suit, size: s }}
            fit="cover"
            className="absolute inset-0 size-full"
            fallback={null}
          />
        ) : (
          <>
            {/* hairline inner border */}
            <div className="pointer-events-none absolute inset-[3.5cqw] rounded-[inherit] border border-(--pc-ink)/10" />

            {s === 'xs' ? (
              <div
                className={cn(
                  'flex h-full flex-col items-center justify-center font-extrabold leading-none',
                  color,
                )}
              >
                <span style={{ fontSize: '40cqw' }}>{rank}</span>
                <span style={{ fontSize: '40cqw' }}>{glyph}</span>
              </div>
            ) : (
              <>
                {/* corner indices */}
                <div
                  className={cn('absolute flex flex-col items-center font-extrabold leading-none', color)}
                  style={{ left: '7cqw', top: '6cqw', gap: '1cqw' }}
                >
                  <span style={{ fontSize: '19cqw', letterSpacing: rank === '10' ? '-0.08em' : undefined }}>
                    {rank}
                  </span>
                  <span style={{ fontSize: '15cqw' }}>{glyph}</span>
                </div>
                <div
                  className={cn(
                    'absolute flex rotate-180 flex-col items-center font-extrabold leading-none',
                    color,
                  )}
                  style={{ right: '7cqw', bottom: '6cqw', gap: '1cqw' }}
                >
                  <span style={{ fontSize: '19cqw', letterSpacing: rank === '10' ? '-0.08em' : undefined }}>
                    {rank}
                  </span>
                  <span style={{ fontSize: '15cqw' }}>{glyph}</span>
                </div>

                {/* centre art */}
                {showPips ? (
                  <div className="absolute" style={{ left: '30%', right: '30%', top: '14%', bottom: '14%' }}>
                    {pips.map(([cx, cy], i) => (
                      <span
                        key={i}
                        className={cn('absolute font-bold leading-none', color)}
                        style={{
                          left: `${cx * 50}%`,
                          top: `${cy * 100}%`,
                          fontSize: rank === '10' || Number(rank) >= 7 ? '19cqw' : '22cqw',
                          transform: `translate(-50%, -50%)${cy > 0.5 ? ' rotate(180deg)' : ''}`,
                        }}
                      >
                        {glyph}
                      </span>
                    ))}
                  </div>
                ) : court && s !== 'sm' ? (
                  <div
                    className={cn(
                      'absolute grid place-items-center overflow-hidden rounded-[3cqw] border border-current/25',
                      color,
                    )}
                    style={{
                      left: '25%',
                      right: '25%',
                      top: '14%',
                      bottom: '14%',
                      background:
                        'linear-gradient(160deg, color-mix(in oklab, currentColor 14%, transparent), color-mix(in oklab, currentColor 4%, transparent))',
                    }}
                  >
                    <GameAsset
                      slot={`card-court-${rank}`}
                      data={{ suit, size: s, rank }}
                      fit="cover"
                      className="absolute inset-0 size-full"
                      fallback={
                        <span
                          className="font-extrabold leading-none"
                          style={{
                            fontSize: '42cqw',
                            fontFamily: 'var(--g-card-font, Georgia, "Times New Roman", serif)',
                          }}
                        >
                          {rank}
                        </span>
                      }
                    />
                    <span
                      className="absolute left-[6cqw] top-[4cqw] leading-none"
                      style={{ fontSize: '12cqw', display: hasCourtArt ? 'none' : undefined }}
                    >
                      {glyph}
                    </span>
                    <span
                      className="absolute bottom-[4cqw] right-[6cqw] rotate-180 leading-none"
                      style={{ fontSize: '12cqw', display: hasCourtArt ? 'none' : undefined }}
                    >
                      {glyph}
                    </span>
                  </div>
                ) : (
                  <div
                    className={cn('absolute inset-0 flex items-center justify-center font-extrabold leading-none', color)}
                    style={{ fontSize: rank === 'A' ? '60cqw' : '48cqw' }}
                  >
                    {glyph}
                  </div>
                )}
              </>
            )}
          </>
        )}

        {/* gloss: light from the top-left (strength = --g-gloss / --g-light) */}
        <div
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          style={{
            backgroundImage:
              'linear-gradient(118deg, oklch(1 0 0 / calc(0.6 * var(--g-gloss, 1))) 0%, oklch(1 0 0 / calc(0.12 * var(--g-gloss, 1))) 26%, oklch(1 0 0 / 0) 46%), linear-gradient(0deg, oklch(0 0 0 / calc(0.07 * var(--g-light, 1))), oklch(0 0 0 / 0) 30%)',
          }}
        />
      </div>
    );
  },
);
PlayingCardFace.displayName = 'PlayingCardFace';

export interface PlayingCardBackProps
  extends
    Omit<React.HTMLAttributes<HTMLDivElement>, 'children'>,
    Pick<VariantProps<typeof playingCardVariants>, 'size' | 'state'> {}

const LATTICE_LINE = 'color-mix(in oklab, var(--g-accent) 55%, white)';
/** The dark the default back's accent is mixed into (`--g-card-back-shade`). */
const BACK_SHADE = 'var(--g-card-back-shade, oklch(0.16 0 0))';
const LATTICE_BASE = `color-mix(in oklab, var(--g-accent) 52%, ${BACK_SHADE})`;

/** Back of a playing card (face-down / empty slot). */
const PlayingCardBack = React.forwardRef<HTMLDivElement, PlayingCardBackProps>(
  ({ size, state, className, style, ...props }, ref) => {
    const flat = useSkinVar('--g-finish', 'glossy') === 'flat';
    return (
      <div
        ref={ref}
        aria-hidden
        className={cn(playingCardVariants({ size, state }), className)}
        style={{
          containerType: 'inline-size',
          backgroundImage:
            'linear-gradient(160deg, color-mix(in oklab, var(--pc-paper) 98.5%, black), color-mix(in oklab, var(--pc-paper) 91%, black))',
          ...style,
        }}
        {...props}
      >
        <GameAsset
          slot="card-back"
          data={{ size: size ?? 'md' }}
          fit="cover"
          className="absolute inset-0 size-full"
          fallback={
            <>
              {/* lattice field */}
              <div
                className="absolute rounded-[inherit] border border-(--g-accent)/70"
                style={{
                  inset: '7cqw',
                  backgroundColor: LATTICE_BASE,
                  backgroundImage: `linear-gradient(45deg, transparent 44%, ${LATTICE_LINE} 44% 56%, transparent 56%), linear-gradient(-45deg, transparent 44%, ${LATTICE_LINE} 44% 56%, transparent 56%)`,
                  backgroundSize: '15cqw 15cqw',
                  boxShadow: `inset 0 0 0 2cqw ${LATTICE_BASE}, inset 0 0 0 2.6cqw oklch(1 0 0 / calc(0.35 * var(--g-light, 1)))`,
                }}
              />
              {/* centre emblem */}
              <div className="absolute inset-0 grid place-items-center">
                <span
                  className="grid rotate-45 place-items-center border border-white/60"
                  style={{
                    width: '38cqw',
                    height: '38cqw',
                    borderRadius: '5cqw',
                    background: flat
                      ? `color-mix(in oklab, var(--g-accent) 60%, ${BACK_SHADE})`
                      : `radial-gradient(circle at 35% 30%, color-mix(in oklab, var(--g-accent) 55%, white), color-mix(in oklab, var(--g-accent) 65%, ${BACK_SHADE}))`,
                    boxShadow:
                      'inset 0 0 0 2cqw oklch(0 0 0 / calc(0.18 * var(--g-light, 1))), 0 2px 4px oklch(0 0 0 / calc(0.4 * var(--g-shadow, 1)))',
                  }}
                >
                  <span className="-rotate-45 font-extrabold leading-none text-white/90" style={{ fontSize: '20cqw' }}>
                    ♠
                  </span>
                </span>
              </div>
              {/* texture layer (`--g-tex-card-back`) */}
              <div
                className="pointer-events-none absolute inset-0 rounded-[inherit]"
                style={{ backgroundImage: 'var(--g-tex-card-back, none)', backgroundSize: 'cover' }}
              />
            </>
          }
        />
        <div
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          style={{
            backgroundImage:
              'linear-gradient(118deg, oklch(1 0 0 / calc(0.4 * var(--g-gloss, 1))) 0%, oklch(1 0 0 / 0) 40%)',
          }}
        />
      </div>
    );
  },
);
PlayingCardBack.displayName = 'PlayingCardBack';

export interface FlipCard3DProps extends Pick<VariantProps<typeof playingCardVariants>, 'size' | 'state'> {
  rank: string;
  suit: PlayingCardSuit;
  /** Show the face (default). `false` shows the back; toggling flips with a lift. */
  faceUp?: boolean;
  /**
   * Entrance when the card mounts:
   * - `none` (default): appears settled, no animation.
   * - `flip`: appears in place face-down, then flips face-up.
   * - `deal`: slides in from `from`, rotating, then settles and flips face-up.
   */
  enter?: 'none' | 'flip' | 'deal';
  /** Seconds to wait before the entrance / flip starts. */
  delay?: number;
  /**
   * Seconds from the entrance start to the flip (default 0.3 for `deal`, so the
   * card turns as it settles; 0.1 for `flip`). Past ~0.4 a dealt card lands face
   * down and turns over after.
   */
  flipAfter?: number;
  /**
   * Deal origin offset in px (default top-right, where a shoe would be), with the
   * card's tilt and scale there (default 14° and 0.92), e.g. to leave a deck that
   * lies sideways at a smaller size.
   */
  from?: { x: number; y: number; rotate?: number; scale?: number };
  /** Overrides `--g-flip-mode` for a game whose reveal must turn over (or fade). */
  flipMode?: 'flip' | 'fade';
  /** A game's own face art in place of `PlayingCardFace` (same size; `size` and `state` then don't apply to it). */
  face?: React.ReactNode;
  /** A game's own back art in place of `PlayingCardBack`. */
  back?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

const EASE_OUT: [number, number, number, number] = [0.22, 0.85, 0.32, 1];

/**
 * A card with both sides hinged on the Y axis. Dealt cards slide in, rotate and
 * settle, then flip to their face with a short lift. Transform and opacity only.
 * `--g-flip-mode: fade` swaps the rotation for a cross-fade (no perspective),
 * unless the game pins `flipMode`.
 */
function FlipCard3D({
  rank,
  suit,
  size,
  state,
  faceUp = true,
  enter = 'none',
  delay = 0,
  flipAfter,
  from = { x: 72, y: -64 },
  flipMode,
  face,
  back,
  className,
  style,
}: FlipCard3DProps) {
  const reduce = useReducedMotion();
  const skinMode = useSkinVar('--g-flip-mode', 'flip');
  const fade = (flipMode ?? skinMode) === 'fade';
  const perspective = useSkinNumber('--g-perspective', 900);
  const depth = useSkinNumber('--g-depth-scale', 1);
  const animateEnter = enter !== 'none' && !reduce;
  const flipDelay = delay + (flipAfter ?? (enter === 'deal' ? 0.3 : enter === 'flip' ? 0.1 : 0));
  const dur = reduce ? 0 : 0.5;

  const lift = React.useMemo(
    () => (reduce ? 0 : [0, -14 * depth, 0]),
    [reduce, depth],
  );
  const hinge = React.useMemo(() => ({ rotateY: faceUp ? 0 : 180, y: lift }), [faceUp, lift]);

  const hide: React.CSSProperties = { backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' };
  const faceArt = face ?? <PlayingCardFace size={size} state={state} rank={rank} suit={suit} aria-hidden />;
  const backArt = back ?? <PlayingCardBack size={size} state={state} />;

  return (
    <motion.div
      className={cn('relative shrink-0', className)}
      style={style}
      role="img"
      aria-label={faceUp ? `${rank} of ${suit}` : 'Face-down card'}
      initial={
        enter === 'deal' && animateEnter
          ? { opacity: 0, x: from.x, y: from.y, rotate: from.rotate ?? 14, scale: from.scale ?? 0.92 }
          : false
      }
      animate={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
      transition={{ duration: reduce ? 0 : 0.38, delay, ease: EASE_OUT }}
    >
      {fade ? (
        <motion.div
          className="relative"
          animate={{ y: lift }}
          transition={{ y: { duration: dur, delay: flipDelay, times: [0, 0.4, 1], ease: 'easeOut' } }}
        >
          <motion.div
            initial={animateEnter ? { opacity: 0 } : false}
            animate={{ opacity: faceUp ? 1 : 0 }}
            transition={{ duration: dur * 0.6, delay: flipDelay + dur * 0.2, ease: 'easeInOut' }}
          >
            {faceArt}
          </motion.div>
          <motion.div
            className="absolute inset-0"
            initial={animateEnter ? { opacity: 1 } : false}
            animate={{ opacity: faceUp ? 0 : 1 }}
            transition={{ duration: dur * 0.6, delay: flipDelay + dur * 0.2, ease: 'easeInOut' }}
          >
            {backArt}
          </motion.div>
        </motion.div>
      ) : (
        <motion.div
          className="relative"
          style={{ transformStyle: 'preserve-3d', transformPerspective: perspective }}
          initial={animateEnter ? { rotateY: 180 } : false}
          animate={hinge}
          transition={{
            rotateY: { duration: dur, delay: flipDelay, ease: [0.45, 0, 0.2, 1] },
            y: { duration: dur, delay: flipDelay, times: [0, 0.4, 1], ease: 'easeOut' },
          }}
        >
          <div style={hide}>{faceArt}</div>
          <div className="absolute inset-0" style={{ ...hide, transform: 'rotateY(180deg)' }}>
            {backArt}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
FlipCard3D.displayName = 'FlipCard3D';

// eslint-disable-next-line react-refresh/only-export-components
export { PlayingCardFace, PlayingCardBack, FlipCard3D, playingCardVariants };
