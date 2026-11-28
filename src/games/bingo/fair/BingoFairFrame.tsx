import { useMemo, useState } from 'react';
import {
  GameHeading,
  GameParagraph,
  formatMultiplier,
  type FairFrameProps,
} from '../../core';
import { BingoBall } from '../components/BingoBall';
import { BingoCardView } from '../components/BingoCardView';
import type { BingoFairResult } from '../types';
import { BINGO_TOTAL_NUMBERS, evaluateCard } from '../utils/bingo';
import '../skin.css';

function Readout({ label, value }: { label: string; value: string }) {
  return (
    <div className="g-glass flex min-w-0 flex-1 flex-col gap-1 rounded-(--g-radius) px-2 py-2 frame-sm:px-3">
      <GameHeading as="span" variant="eyebrow" className="truncate whitespace-nowrap frame-max-sm:text-(length:--g-text-2xs) frame-max-sm:tracking-normal">
        {label}
      </GameHeading>
      <span className="font-(family-name:--g-font-heading) text-(length:--g-text-base) font-bold tabular-nums leading-none text-(--g-fg) frame-sm:text-(length:--g-text-lg)">
        {value}
      </span>
    </div>
  );
}

/** Static verification view of a Bingo round showing drawn balls, cards and results */
export function BingoFairFrame({ snapshot }: FairFrameProps<BingoFairResult>) {
  const drawnNumbers = snapshot.result?.drawnNumbers ?? [];
  const cardCount = snapshot.result?.cardCount ?? 1;
  const totalLinesCount = snapshot.result?.totalLinesCount ?? 0;
  const isWin = snapshot.outcome === 'win';
  const cards = snapshot.result?.cards ?? [];

  const [activePageIndex, setActivePageIndex] = useState(0);

  const visibleDrawnSet = useMemo(() => new Set(drawnNumbers), [drawnNumbers]);

  const cardsWithResults = useMemo(() => {
    return cards.map((card, idx) => {
      const evalRes = evaluateCard(card, drawnNumbers, idx);
      return { card, lines: evalRes.lines, linesCount: evalRes.linesCount };
    });
  }, [cards, drawnNumbers]);

  const winningCardsCount = useMemo(
    () => cardsWithResults.filter((c) => c.linesCount > 0).length,
    [cardsWithResults],
  );

  // Paginate or grid display if multiple cards
  const displayCards = cardsWithResults.slice(0, cardCount);
  const isMultiCard = displayCards.length > 1;

  return (
    <div className="flex w-full max-w-140 flex-col items-center">
      <GameParagraph variant="hint" className="mb-2 text-center">
        {drawnNumbers.length} balls drawn from {BINGO_TOTAL_NUMBERS}
      </GameParagraph>

      {/* Balls drawn grid: 2 rows of 10 balls */}
      <div className="grid grid-cols-10 gap-1.5 sm:gap-2">
        {drawnNumbers.map((num) => (
          <BingoBall
            key={num}
            number={num}
            className="size-7 sm:size-8"
            textClassName="text-(length:--g-text-2xs) sm:text-(length:--g-text-xs)"
          />
        ))}
      </div>

      {/* Readout stats */}
      <div className="mt-4 flex w-full gap-2">
        <Readout label="Cards" value={`${cardCount}`} />
        <Readout label="Lines" value={`${totalLinesCount}`} />
        <Readout label="Won Cards" value={`${winningCardsCount}`} />
        <Readout label="Outcome" value={isWin ? formatMultiplier(snapshot.multiplier) : 'No win'} />
      </div>

      {/* Display Cards */}
      {displayCards.length > 0 ? (
        <div className="mt-5 flex w-full flex-col items-center gap-3">
          <div className="flex w-full items-center justify-between px-1">
            <GameHeading as="h4" variant="eyebrow" className="text-(length:--g-text-xs) font-bold uppercase tracking-wider text-(--g-muted)">
              Cards in play ({displayCards.length})
            </GameHeading>
            {isMultiCard && (
              <span className="text-(length:--g-text-2xs) text-(--g-muted)">
                {winningCardsCount > 0 ? `${winningCardsCount} winning card${winningCardsCount > 1 ? 's' : ''}` : 'No winning lines'}
              </span>
            )}
          </div>

          {displayCards.length === 1 ? (
            <div className="w-full max-w-72">
              <BingoCardView
                card={displayCards[0].card}
                visibleDrawnSet={visibleDrawnSet}
                lines={displayCards[0].lines}
                cardIndex={0}
                size="lg"
              />
            </div>
          ) : (
            <div className="flex w-full flex-col gap-2.5">
              {/* If up to 4 cards, show in a clean responsive 2-column grid */}
              {displayCards.length <= 4 ? (
                <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {displayCards.map((c, idx) => (
                    <div key={idx} className="w-full">
                      <BingoCardView
                        card={c.card}
                        visibleDrawnSet={visibleDrawnSet}
                        lines={c.lines}
                        cardIndex={idx}
                        size="md"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                /* For 10, 25, 50 cards, provide quick tab/switcher & scrollable preview */
                <div className="flex w-full flex-col gap-2">
                  <div className="flex max-w-full items-center gap-1.5 overflow-x-auto pb-1">
                    {displayCards.map((c, idx) => {
                      const hasWon = c.linesCount > 0;
                      const isSelected = activePageIndex === idx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setActivePageIndex(idx)}
                          className={`relative inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-(length:--g-text-2xs) font-semibold transition-all ${
                            isSelected
                              ? 'bg-(--g-primary) text-(--g-primary-fg) shadow-sm'
                              : hasWon
                              ? 'border border-(--g-success)/50 bg-(--g-success)/15 text-(--g-success)'
                              : 'bg-(--g-surface-2) text-(--g-muted) hover:text-(--g-fg)'
                          }`}
                        >
                          Card {idx + 1}
                          {hasWon && <span className="font-bold">★</span>}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex w-full flex-col items-center">
                    <div className="w-full max-w-72">
                      <BingoCardView
                        card={displayCards[activePageIndex].card}
                        visibleDrawnSet={visibleDrawnSet}
                        lines={displayCards[activePageIndex].lines}
                        cardIndex={activePageIndex}
                        size="lg"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
