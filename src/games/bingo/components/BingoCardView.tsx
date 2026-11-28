import { memo, useMemo, type CSSProperties } from 'react';
import { GameAsset, Tile3D, cn, formatMultiplier } from '../../core';
import type { BingoCard, BingoLinePattern } from '../types';
import { getLineMultiplier } from '../utils/bingo';

export type CardViewSize = 'lg' | 'md' | 'sm' | 'modal';

const LETTERS = ['B', 'I', 'N', 'G', 'O'] as const;

const SIZE = {
  modal: { pad: 'p-3 frame-sm:p-4', gap: 'gap-1.5 frame-sm:gap-2', cell: 'text-(length:--g-text-lg)', head: 'text-(length:--g-text-sm)', lift: 4, radius: 10, letters: true },
  lg: { pad: 'p-2.5 frame-sm:p-3', gap: 'gap-1 frame-sm:gap-1.5', cell: 'text-(length:--g-text-sm) frame-sm:text-(length:--g-text-base)', head: 'text-(length:--g-text-xs)', lift: 3, radius: 8, letters: true },
  md: { pad: 'p-2', gap: 'gap-1', cell: 'text-(length:--g-text-2xs) frame-sm:text-(length:--g-text-xs)', head: 'text-(length:--g-text-2xs)', lift: 2, radius: 6, letters: false },
  // Dense grids: below the smallest type step, scaled from it so the host's scale still applies.
  sm: { pad: 'p-2', gap: 'gap-1', cell: 'text-[length:calc(var(--g-text-2xs)*0.8)]', head: 'text-[length:calc(var(--g-text-2xs)*0.85)]', lift: 1, radius: 3, letters: false },
} satisfies Record<CardViewSize, object>;

const CELL_STYLE = { '--tile': 'var(--g-bingo-cell, var(--g-surface-3))' } as CSSProperties;
const DAUB_STYLE = { '--tile': 'var(--g-bingo-daub, var(--g-success))' } as CSSProperties;
const FREE_STYLE = { '--tile': 'var(--g-bingo-free, var(--g-gold))' } as CSSProperties;
const WIN_STYLE = { '--tile': 'var(--g-bingo-win-ring, var(--g-bingo-win))' } as CSSProperties;

interface BingoCardViewProps {
  card: BingoCard;
  visibleDrawnSet: Set<number>;
  lines?: BingoLinePattern[];
  cardIndex: number;
  size?: CardViewSize;
  onClick?: () => void;
  className?: string;
}

/** One 5x5 card (store-free). Daubed cells take `--g-bingo-daub`, the centre `--g-bingo-free`, cells on a completed line `--g-bingo-win-ring`. */
export const BingoCardView = memo(function BingoCardView({
  card,
  visibleDrawnSet,
  lines = [],
  cardIndex,
  size = 'md',
  onClick,
  className,
}: BingoCardViewProps) {
  const s = SIZE[size];
  const won = lines.length > 0;
  // Cells on a completed line: filled with the win colour (a free centre on a line counts too).
  const winCells = useMemo(() => new Set(lines.flatMap((l) => l.indices)), [lines]);

  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={onClick ? `Card ${cardIndex + 1}, open larger view` : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      data-win={won ? 'true' : undefined}
      className={cn(
        'g-bingo-card relative flex w-full min-w-0 flex-col gap-1.5 select-none transition-[transform,filter,box-shadow] duration-200',
        s.pad,
        onClick &&
          'cursor-pointer hover:-translate-y-px hover:brightness-110 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--g-accent)/70',
        className,
      )}
    >
      {size !== 'modal' ? (
        <div className={cn('flex items-center justify-between gap-1 font-semibold leading-none', s.head)}>
          <span className="truncate text-(--g-muted)">
            {size === 'sm' ? cardIndex + 1 : `Card ${cardIndex + 1}`}
          </span>
          {won ? (
            <span className="tabular-nums text-(--g-bingo-win-ring,var(--g-bingo-win))">
              {formatMultiplier(getLineMultiplier(lines.length))}
            </span>
          ) : null}
        </div>
      ) : null}

      {s.letters ? (
        <div className={cn('grid grid-cols-5 text-center font-semibold leading-none text-(--g-muted)', s.gap, s.head)}>
          {LETTERS.map((l) => (
            <span key={l}>{l}</span>
          ))}
        </div>
      ) : null}

      <div className="relative aspect-square w-full">
        <div className={cn('grid size-full grid-cols-5 grid-rows-5', s.gap)}>
          {card.map((num, idx) => {
            const isFree = idx === 12;
            const daubed = !isFree && visibleDrawnSet.has(num);
            const isWin = winCells.has(idx);
            return (
              <Tile3D
                as="div"
                key={idx}
                lift={s.lift}
                radius={s.radius}
                style={isWin ? WIN_STYLE : isFree ? FREE_STYLE : daubed ? DAUB_STYLE : CELL_STYLE}
                className={cn(
                  'flex items-center justify-center overflow-hidden font-semibold tabular-nums leading-none',
                  s.cell,
                  isWin
                    ? 'g-bingo-daubed text-(--g-bingo-win-fg,var(--g-fg))'
                    : isFree
                    ? 'text-(--g-bingo-free-fg,var(--g-gold-fg))'
                    : daubed
                      ? 'g-bingo-daubed text-(--g-bingo-daub-fg,var(--g-success-fg))'
                      : 'text-(--g-fg)/85 hover:brightness-125',
                )}
              >
                {isFree ? (
                  <GameAsset
                    slot="bingo-free"
                    className="relative z-10 size-[60%]"
                    fallback={
                      <span aria-label="Free space" className="relative z-10">
                        ★
                      </span>
                    }
                  />
                ) : (
                  <>
                    {daubed && !isWin ? (
                      <GameAsset
                        slot="bingo-daub"
                        data={{ number: num }}
                        className="pointer-events-none absolute inset-0 size-full"
                        fallback={null}
                      />
                    ) : null}
                    <span className="relative z-10">{num}</span>
                  </>
                )}
              </Tile3D>
            );
          })}
        </div>
      </div>
    </div>
  );
});
