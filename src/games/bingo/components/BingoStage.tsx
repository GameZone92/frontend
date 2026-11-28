import { useLayoutEffect, useMemo, useState } from 'react';
import {
  GameParagraph,
  StageResultToast,
  StageStatus,
  Tile3D,
  cn,
  formatMoney,
  formatMultiplier,
} from '../../core';
import '../skin.css';
import { useBingoStore } from '../store/bingoStore';
import { BINGO_DRAW_COUNT, BINGO_LINE_MULTIPLIERS, evaluateCard } from '../utils/bingo';
import { BingoCardModal } from './BingoCardModal';
import { BingoCardView, type CardViewSize } from './BingoCardView';
import { BingoDispenser } from './BingoDispenser';

const PAY_TIERS = Object.entries(BINGO_LINE_MULTIPLIERS).map(([lines, mult]) => ({
  lines: Number(lines),
  mult,
}));
const TOP_TIER = PAY_TIERS[PAY_TIERS.length - 1]!.lines;

/** Stage width (px) from which several cards use the featured layout instead of a scrolling grid. */
const FEATURED_MIN_WIDTH = 800;
/** Below this stage width the scrolling grid is one column of full-size cards, else three compact ones. */
const SINGLE_COLUMN_MAX_WIDTH = 480;

/**
 * Width of an element, kept current with a ResizeObserver. Measured before paint on mount,
 * and a zero width (element hidden or detached for a moment) keeps the last real width,
 * so the card layout never drops to the phone layout by mistake.
 */
function useWidth(): [(el: HTMLElement | null) => void, number] {
  const [el, setEl] = useState<HTMLElement | null>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    if (!el) return;
    const update = (w: number) => {
      if (w > 0) setWidth(w);
    };
    update(el.getBoundingClientRect().width);
    const ro = new ResizeObserver(([entry]) => update(entry!.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, [el]);
  return [setEl, width];
}

/** READY / DRAWING / WIN / NO WIN pill for the stage header. */
export function BingoStatus() {
  const status = useBingoStore((s) => s.status);
  const revealCount = useBingoStore((s) => s.revealCount);
  const lastResult = useBingoStore((s) => s.lastResult);

  if (status === 'drawing') {
    return (
      <StageStatus tone="info" live>
        Drawing · {revealCount}/{BINGO_DRAW_COUNT}
      </StageStatus>
    );
  }
  if (status !== 'settled' || !lastResult) return <StageStatus>Ready</StageStatus>;
  return lastResult.totalPayout > 0 ? (
    <StageStatus tone="win">Win</StageStatus>
  ) : (
    <StageStatus tone="loss">No win</StageStatus>
  );
}

export function BingoStage() {
  const cards = useBingoStore((s) => s.cards);
  const cardCount = useBingoStore((s) => s.cardCount);
  const status = useBingoStore((s) => s.status);
  const drawn = useBingoStore((s) => s.drawn);
  const revealCount = useBingoStore((s) => s.revealCount);
  const bet = useBingoStore((s) => s.bet);
  const lastResult = useBingoStore((s) => s.lastResult);
  const lastRoundId = useBingoStore((s) => s.history[0]?.id);
  const openPreviewModal = useBingoStore((s) => s.openPreviewModal);

  const isDrawing = status === 'drawing';
  const showResult = status === 'settled' && lastResult != null;
  const isWin = (lastResult?.totalPayout ?? 0) > 0;

  const visibleDrawn = useMemo(() => drawn.slice(0, revealCount), [drawn, revealCount]);
  const visibleDrawnSet = useMemo(() => new Set(visibleDrawn), [visibleDrawn]);

  const activeCards = useMemo(() => cards.slice(0, cardCount), [cards, cardCount]);
  const cardResults = useMemo(
    () => activeCards.map((card, idx) => evaluateCard(card, visibleDrawn, idx)),
    [activeCards, visibleDrawn],
  );
  const bestLines = useMemo(
    () => cardResults.reduce((m, r) => Math.max(m, r.linesCount), 0),
    [cardResults],
  );
  const winningCards = cardResults.filter((r) => r.linesCount > 0).length;
  const linesHit = cardResults.reduce((sum, r) => sum + r.linesCount, 0);

  const [stageRef, stageWidth] = useWidth();
  const featured = cardCount > 1 && stageWidth >= FEATURED_MIN_WIDTH;
  // Columns and card size both follow the stage width (not the viewport), so they never disagree
  // when the site layout narrows the stage on a wide screen.
  const singleColumn = stageWidth < SINGLE_COLUMN_MAX_WIDTH;

  const renderCard = (idx: number, size: CardViewSize, className?: string) => (
    <BingoCardView
      key={idx}
      card={activeCards[idx]!}
      visibleDrawnSet={visibleDrawnSet}
      lines={cardResults[idx]?.lines}
      cardIndex={idx}
      size={size}
      onClick={() => openPreviewModal(idx)}
      className={className}
    />
  );

  return (
    <>
      <div ref={stageRef} className="flex w-full flex-col items-center gap-4 frame-sm:gap-5">
        <BingoDispenser visibleDrawn={visibleDrawn} isDrawing={isDrawing} />

        {cardCount > 1 ? (
          // Cards in play, and a pulsing tally as soon as any card completes a line.
          <div className="-mb-2 flex w-full max-w-215 items-center justify-between gap-3 px-2 text-(length:--g-text-xs) font-semibold frame-sm:-mb-3">
            <span className="text-(--g-muted)">
              <span className="text-(--g-fg)">{cardCount} cards in play</span> · tap any card to zoom
            </span>
            {winningCards > 0 ? (
              <span className="animate-pulse text-(--g-success)">
                {winningCards} card{winningCards === 1 ? '' : 's'} won ({linesHit} line{linesHit === 1 ? '' : 's'})
              </span>
            ) : null}
          </div>
        ) : null}

        <div className={cn('g-bingo-tray w-full p-2 frame-sm:p-3', cardCount === 1 ? 'max-w-90' : 'max-w-215')}>
          {cardCount === 1 ? (
            renderCard(0, 'lg')
          ) : featured ? (
            // Cards 1 and 2 large, 3–6 in a 2×2 block on the right (all the same height),
            // then 7–10 under cards 1 and 2, or the rest in a scrolling grid.
            <div className="flex flex-col gap-2.5">
              <div className="flex items-stretch gap-2.5">
                <div className="flex min-w-0 flex-1">{renderCard(0, 'lg', 'h-full')}</div>
                <div className="flex min-w-0 flex-1">{renderCard(1, 'lg', 'h-full')}</div>
                <div className="grid w-62.5 shrink-0 grid-cols-2 grid-rows-2 gap-2">
                  {[2, 3, 4, 5].map((idx) => renderCard(idx, 'sm', 'h-full justify-center'))}
                </div>
              </div>
              {cardCount === 10 ? (
                <div className="flex gap-2.5">
                  <div className="grid min-w-0 flex-1 grid-cols-2 gap-2">{[6, 7].map((idx) => renderCard(idx, 'sm'))}</div>
                  <div className="grid min-w-0 flex-1 grid-cols-2 gap-2">{[8, 9].map((idx) => renderCard(idx, 'sm'))}</div>
                  <div aria-hidden className="w-62.5 shrink-0" />
                </div>
              ) : (
                <div className="max-h-75 overflow-y-auto overscroll-contain pr-1 [&::-webkit-scrollbar-button]:h-0">
                  <div className="grid grid-cols-6 gap-2 p-0.75">
                    {activeCards.slice(6).map((_, offset) => renderCard(offset + 6, 'sm'))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="max-h-140 overflow-y-auto overscroll-contain pr-1 [&::-webkit-scrollbar-button]:h-0">
              <div
                className={cn(
                  'grid justify-items-center gap-3 p-0.75',
                  singleColumn ? 'grid-cols-1' : 'grid-cols-3',
                )}
              >
                {/* One column gets the full-size card; three columns use the compact one. */}
                {activeCards.map((_, idx) =>
                  renderCard(idx, singleColumn ? 'lg' : 'md', singleColumn ? 'max-w-80' : undefined),
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex w-full flex-wrap justify-center gap-x-2 gap-y-3 pb-1">
          {PAY_TIERS.map(({ lines, mult }) => {
            const active =
              drawn.length > 0 && (lines === TOP_TIER ? bestLines >= TOP_TIER : bestLines === lines);
            return (
              <Tile3D
                as="div"
                key={lines}
                tone={active ? 'success' : 'neutral'}
                lift={active ? 5 : 3}
                radius={10}
                className={cn(
                  'flex min-w-16 flex-col items-center justify-center gap-1 px-2 py-1.5 text-center frame-sm:min-w-18',
                  active ? 'text-(--g-success-fg)' : 'text-(--g-fg)/80',
                )}
              >
                <span className="relative z-10 text-(length:--g-text-2xs) font-semibold opacity-70">
                  {lines === TOP_TIER ? `${lines}+ lines` : `${lines} line${lines === 1 ? '' : 's'}`}
                </span>
                <span className="relative z-10 text-(length:--g-text-xs) font-bold tabular-nums leading-none">
                  {mult.toLocaleString('en-US')}×
                </span>
              </Tile3D>
            );
          })}
        </div>
      </div>

      <GameParagraph variant="hint" className="mt-3 flex min-h-10 max-w-140 items-center justify-center px-3 text-center">
        {isDrawing
          ? `Drawing ${BINGO_DRAW_COUNT} balls — ${revealCount} out so far`
          : showResult && lastResult
            ? isWin
              ? `${lastResult.winningCardsCount} card${lastResult.winningCardsCount === 1 ? '' : 's'} won · ${lastResult.totalLinesCount} line${lastResult.totalLinesCount === 1 ? '' : 's'} — paid ${formatMultiplier(lastResult.totalMultiplier)}`
              : 'No completed lines this round'
            : cardCount === 1
              ? 'Complete a row, column or diagonal to win — tap the card to see it larger'
              : 'Complete a row, column or diagonal on any card to win'}
      </GameParagraph>

      <StageResultToast
        show={showResult}
        resultKey={lastRoundId ?? 'none'}
        tone={isWin ? 'win' : 'loss'}
        label={isWin ? 'Paid out' : 'No payout'}
        value={isWin ? `+$${formatMoney(lastResult?.totalPayout ?? 0)}` : `−$${formatMoney(bet)}`}
        detail={isWin ? formatMultiplier(lastResult?.totalMultiplier ?? 0) : undefined}
      />

      <BingoCardModal />
    </>
  );
}
