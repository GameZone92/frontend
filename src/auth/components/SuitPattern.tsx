import type { ReactNode } from 'react';
import { cn } from '@shared/lib/cn';

const PATTERN_ID = 'auth-suit-pattern';

/** Suit glyphs on a 24 x 24 grid. */
const CLUB = (
  <>
    <circle cx="12" cy="7.5" r="4.5" />
    <circle cx="7" cy="14.5" r="4.5" />
    <circle cx="17" cy="14.5" r="4.5" />
    <path d="M12 12c0 3.4-.6 6.6-2.4 9.5h4.8C12.6 18.6 12 15.4 12 12z" />
  </>
);
const DIAMOND = <path d="M12 1.5l7 10.5-7 10.5L5 12z" />;
const HEART = (
  <path d="M12 21.5S3.5 16 3.5 9.8A4.7 4.7 0 0 1 12 7.2a4.7 4.7 0 0 1 8.5 2.6C20.5 16 12 21.5 12 21.5z" />
);
const SPADE = (
  <path d="M12 1.5c3.2 3.8 8.5 6.8 8.5 11.4a4.4 4.4 0 0 1-7.4 3.2c.1 2.1.8 4 2.1 6H8.8c1.3-2 2-3.9 2.1-6a4.4 4.4 0 0 1-7.4-3.2C3.5 8.3 8.8 5.3 12 1.5z" />
);

// const JOKER = (
//   <>
//     <path d="M3 18 5 7l4.5 5L12 4l2.5 8L19 7l2 11z" />
//     <path d="M3 19.5h18V22H3z" />
//     <circle cx="5" cy="5.5" r="1.6" />
//     <circle cx="12" cy="2.5" r="1.6" />
//     <circle cx="19" cy="5.5" r="1.6" />
//   </>
// );

/** A court / ace letter, centred on the 24 x 24 grid. */
// const letter = (value: string) => (
//   <text
//     x="12"
//     y="19.5"
//     textAnchor="middle"
//     fontSize="23"
//     fontWeight="700"
//     style={{ fontFamily: 'var(--font-heading)' }}
//   >
//     {value}
//   </text>
// );

type Tone = 'violet' | 'red' | 'gold' | 'info' | 'gray';

const TONE_FILL: Record<Tone, string> = {
  violet: 'var(--violet-light)',
  red: 'var(--destructive)',
  gold: 'var(--gold)',
  info: 'var(--info)',
  gray: 'var(--accent)',
};

/** One repeat of the sequence: suits alternate with the ace, king, queen and joker. */
const SEQUENCE: { tone: Tone; glyph: ReactNode }[] = [
  { tone: 'gray', glyph: CLUB },
  // { tone: 'gold', glyph: letter('A') },
  { tone: 'gray', glyph: DIAMOND },
  // { tone: 'gold', glyph: letter('K') },
  { tone: 'gray', glyph: HEART },
  // { tone: 'gold', glyph: letter('Q') },
  { tone: 'gray', glyph: SPADE },
  // { tone: 'info', glyph: JOKER },
];

const CELL = 52;
const GLYPH_INSET = 14;
const ROW_SHIFT = 3;
const TILE_WIDTH = CELL * SEQUENCE.length;
const TILE_HEIGHT = CELL * 2;

/**
 * Playing-card suits, aces, kings, queens and jokers tiled behind the auth
 * page. Every row repeats the sequence shifted along by a few cells, so no
 * symbol sits directly under itself. Colours come from the platform palette,
 * kept faint so the form stays the focus.
 */
export function SuitPattern({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      focusable="false"
      className={cn(
        'pointer-events-none absolute inset-0 size-full',
        '[mask-image:linear-gradient(180deg,#000_0%,rgb(0_0_0/0.55)_100%)]',
        className,
      )}
    >
      <defs>
        <pattern
          id={PATTERN_ID}
          width={TILE_WIDTH}
          height={TILE_HEIGHT}
          patternUnits="userSpaceOnUse"
        >
          {[0, 1].map((row) =>
            SEQUENCE.map((_, col) => {
              const { tone, glyph } =
                SEQUENCE[(col + row * ROW_SHIFT) % SEQUENCE.length]!;
              return (
                <g
                  key={`${row}-${col}`}
                  fill={TONE_FILL[tone]}
                  opacity="0.16"
                  transform={`translate(${col * CELL + GLYPH_INSET} ${row * CELL + GLYPH_INSET})`}
                >
                  {glyph}
                </g>
              );
            }),
          )}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${PATTERN_ID})`} />
    </svg>
  );
}
