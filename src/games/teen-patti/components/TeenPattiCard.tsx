import type { CSSProperties, ReactNode } from 'react';
import { GameAsset, cn, type PlayingCardSuit } from '../../core';

/**
 * Teen Patti's own playing cards: a clean face read from its corner (the hands
 * fan, so the corner is what shows of the lower cards) with one large suit, and
 * a plain `--g-teen-patti-card-back` back with a white edge. Skins can still
 * swap in art through the shared `card-face-<rank>-<suit>`, `card-back` and
 * `card-suit-<suit>` slots, and recolour with `--g-card-paper --g-card-ink
 * --g-card-red --g-card-font`.
 */

export type TeenPattiCardSize = 'sm' | 'md' | 'lg';
export type TeenPattiCardState = 'none' | 'win' | 'dim';

/** Card frames: `lg` on the stage (and for its empty slots), `md` on the thumbnail, `sm` for the deck and the verifier. */
const CARD_SIZE: Record<TeenPattiCardSize, string> = {
  sm: 'h-20 w-14 rounded-[calc(7px*var(--g-radius-scale,1))] frame-sm:h-24 frame-sm:w-16',
  md: 'h-24 w-[68px] rounded-[calc(8px*var(--g-radius-scale,1))]',
  lg: 'h-[96px] w-[68px] rounded-[calc(8px*var(--g-radius-scale,1))] frame-sm:h-36 frame-sm:w-[103px] frame-sm:rounded-[calc(10px*var(--g-radius-scale,1))]',
};

/** Suits drawn on a 100 x 100 box. */
const SUIT_SHAPE: Record<PlayingCardSuit, ReactNode> = {
  spades: (
    <path d="M50 6c4 10 42 32 42 56 0 13-10 21-21 21-8 0-14-4-17-9 1 9 4 15 11 20H35c7-5 10-11 11-20-3 5-9 9-17 9C18 83 8 75 8 62 8 38 46 16 50 6Z" />
  ),
  hearts: (
    <path d="M50 90C46 85 8 60 8 32 8 17 19 8 31 8c9 0 15 5 19 13 4-8 10-13 19-13 12 0 23 9 23 24 0 28-38 53-42 58Z" />
  ),
  diamonds: <path d="M50 4Q63 29 88 50 63 71 50 96 37 71 12 50 37 29 50 4Z" />,
  clubs: (
    <>
      <circle cx="50" cy="29" r="19" />
      <circle cx="27" cy="58" r="19" />
      <circle cx="73" cy="58" r="19" />
      <path d="M44 50h12v6c0 16 3 27 11 38H33c8-11 11-22 11-38Z" />
    </>
  ),
};

const isRed = (suit: PlayingCardSuit) => suit === 'hearts' || suit === 'diamonds';

/** One suit, as skin art when `card-suit-<suit>` is set, else the drawing. */
function Suit({ suit, className }: { suit: PlayingCardSuit; className?: string }) {
  return (
    <GameAsset
      slot={`card-suit-${suit}`}
      data={{ suit, size: 'lg' }}
      className={className}
      fallback={
        <svg aria-hidden viewBox="0 0 100 100" fill="currentColor" className={className}>
          {SUIT_SHAPE[suit]}
        </svg>
      }
    />
  );
}

const PAPER = 'var(--g-card-paper, oklch(0.995 0.002 90))';

/** Paper with a faint fall-off, a crisp edge underneath and a soft drop shadow (`--g-edge-scale`, `--g-shadow`). */
const CARD_BASE: CSSProperties = {
  containerType: 'inline-size',
  backgroundImage: `linear-gradient(165deg, ${PAPER} 0%, color-mix(in oklab, ${PAPER} 92%, oklch(0.55 0.02 270)) 100%)`,
};

const SHADOW =
  '0 calc(1.5px*var(--g-edge-scale,1)) 0 oklch(0.74 0.01 270), 0 12px 22px -10px oklch(0 0 0 / calc(0.7*var(--g-shadow,1))), 0 2px 5px oklch(0 0 0 / calc(0.25*var(--g-shadow,1)))';

/** Win: a soft green halo; dim (the other hand lost): darker, colours kept. */
const STATE_STYLE: Record<TeenPattiCardState, CSSProperties> = {
  none: { boxShadow: SHADOW },
  win: {
    boxShadow: `0 0 0 2px var(--g-success), 0 0 18px 2px color-mix(in oklab, var(--g-success) 45%, transparent), ${SHADOW}`,
  },
  dim: { boxShadow: SHADOW, filter: 'brightness(0.7)' },
};

/** Light catching the top-left corner (`--g-gloss`). */
function Gloss() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 rounded-[inherit]"
      style={{
        backgroundImage:
          'linear-gradient(140deg, oklch(1 0 0 / calc(0.42 * var(--g-gloss, 1))) 0%, oklch(1 0 0 / 0) 38%)',
      }}
    />
  );
}

/** A card's face: rank and suit in the top-left corner, one large suit bottom right. */
export function TeenPattiCardFace({
  rank,
  suit,
  size = 'lg',
  state = 'none',
  className,
}: {
  rank: string;
  suit: PlayingCardSuit;
  size?: TeenPattiCardSize;
  state?: TeenPattiCardState;
  className?: string;
}) {
  const wide = rank.length > 1;
  return (
    <div
      aria-hidden
      className={cn(
        'relative shrink-0 overflow-hidden select-none transition-[filter,box-shadow] duration-300',
        CARD_SIZE[size],
        className,
      )}
      style={{
        ...CARD_BASE,
        ...STATE_STYLE[state],
        color: isRed(suit) ? 'var(--g-card-red, oklch(0.56 0.22 23))' : 'var(--g-card-ink, oklch(0.21 0.02 270))',
        fontFamily: 'var(--g-card-font, inherit)',
      }}
    >
      <GameAsset
        slot={`card-face-${rank}-${suit}`}
        data={{ rank, suit, size }}
        fit="cover"
        className="absolute inset-0 size-full"
        fallback={
          <>
            <div className="absolute top-[7cqw] left-[5cqw] flex w-[26cqw] flex-col items-center">
              <span
                className="leading-[0.9] font-black"
                style={{ fontSize: wide ? '25cqw' : '30cqw', letterSpacing: wide ? '-0.09em' : '-0.02em' }}
              >
                {rank}
              </span>
              <Suit suit={suit} className="mt-[3cqw] size-[17cqw]" />
            </div>
            <Suit suit={suit} className="absolute right-[8cqw] bottom-[8cqw] size-[50cqw]" />
          </>
        }
      />
      <Gloss />
    </div>
  );
}

/** Filigree in the corners of an empty card place. */
function SlotOrnament() {
  const corner = 'M6 26 C6 13 13 6 26 6 M12 24 C12 16 16 12 24 12 M6 6 l4 4';
  return (
    <svg
      aria-hidden
      viewBox="0 0 100 140"
      preserveAspectRatio="none"
      className="absolute inset-0 size-full text-(--g-fg)/14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      {[
        '',
        'translate(100 0) scale(-1 1)',
        'translate(0 140) scale(1 -1)',
        'translate(100 140) scale(-1 -1)',
      ].map((t) => (
        <path key={t} d={corner} transform={t} vectorEffect="non-scaling-stroke" />
      ))}
      <path d="M50 58 L58 70 L50 82 L42 70 Z" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** An empty card place (dashed, with filigree), the size of a stage card. */
export function TeenPattiCardSlot({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <div
      aria-hidden
      className={cn('border border-dashed border-(--g-fg)/22 bg-(--g-stage)', CARD_SIZE.lg, className)}
      style={style}
    >
      <SlotOrnament />
    </div>
  );
}

const BACK = 'var(--g-teen-patti-card-back, #6F00E8)';

/** The card back: a white edge around a `--g-teen-patti-card-back` field, lit from the centre, with a spade emblem. */
export function TeenPattiCardBack({
  size = 'lg',
  className,
  style,
}: {
  size?: TeenPattiCardSize;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      aria-hidden
      className={cn('relative shrink-0 overflow-hidden select-none', CARD_SIZE[size], className)}
      style={{ ...CARD_BASE, boxShadow: SHADOW, ...style }}
    >
      <GameAsset
        slot="card-back"
        data={{ size }}
        fit="cover"
        className="absolute inset-0 size-full"
        fallback={
          <div
            className="absolute inset-[5cqw] overflow-hidden rounded-[6cqw]"
            style={{
              backgroundImage: `radial-gradient(130% 95% at 50% 32%, color-mix(in oklab, ${BACK} 80%, white) 0%, ${BACK} 50%, color-mix(in oklab, ${BACK} 70%, black) 100%)`,
              boxShadow: 'inset 0 0 0 1px oklch(1 0 0 / 0.16)',
            }}
          >
            <div className="absolute inset-[6cqw] rounded-[3cqw] border border-white/25" />
            <div className="absolute inset-0 grid place-items-center">
              <div className="grid size-[46cqw] place-items-center rounded-full border border-white/40 bg-white/10 shadow-[0_0_0_3cqw_oklch(1_0_0/0.06)]">
                <svg aria-hidden viewBox="0 0 100 100" fill="currentColor" className="size-[22cqw] text-white/90">
                  {SUIT_SHAPE.spades}
                </svg>
              </div>
            </div>
          </div>
        }
      />
      <Gloss />
    </div>
  );
}
