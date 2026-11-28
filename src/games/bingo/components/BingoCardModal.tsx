import { useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  GameButton,
  GameModal,
  GameParagraph,
  formatMoney,
  formatMultiplier,
} from '../../core';
import { useBingoStore } from '../store/bingoStore';
import { evaluateCard } from '../utils/bingo';
import { BingoCardView } from './BingoCardView';

/** Larger view of one card, with previous / next across the cards in play. */
export function BingoCardModal() {
  const index = useBingoStore((s) => s.previewModalIndex);
  const close = useBingoStore((s) => s.closePreviewModal);
  const next = useBingoStore((s) => s.nextPreviewModal);
  const prev = useBingoStore((s) => s.prevPreviewModal);

  const cards = useBingoStore((s) => s.cards);
  const cardCount = useBingoStore((s) => s.cardCount);
  const drawn = useBingoStore((s) => s.drawn);
  const revealCount = useBingoStore((s) => s.revealCount);
  const status = useBingoStore((s) => s.status);
  const lastResult = useBingoStore((s) => s.lastResult);
  const betPerCard = useBingoStore((s) => s.betPerCard);

  const open = index !== null;
  const multi = cardCount > 1;

  useEffect(() => {
    if (!open || !multi) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, multi, next, prev]);

  const visibleDrawn = useMemo(() => drawn.slice(0, revealCount), [drawn, revealCount]);
  const visibleDrawnSet = useMemo(() => new Set(visibleDrawn), [visibleDrawn]);

  if (index === null) return null;

  const card = cards[index] ?? cards[0]!;
  const live = evaluateCard(card, visibleDrawn, index, betPerCard);
  // Once settled, show what the round actually paid (the bet may have changed since).
  const settled = status === 'settled' ? lastResult?.cardResults[index] : undefined;
  const result = settled ?? live;

  return (
    <GameModal
      open
      onClose={close}
      title={multi ? `Card ${index + 1} of ${cardCount}` : 'Your card'}
      size="sm"
      footer={
        multi ? (
          <>
            <GameButton variant="secondary" size="sm" onClick={prev} aria-label="Previous card">
              <ChevronLeftIcon />
              Previous
            </GameButton>
            <GameButton variant="secondary" size="sm" onClick={next} aria-label="Next card">
              Next
              <ChevronRightIcon />
            </GameButton>
          </>
        ) : undefined
      }
    >
      {/* The card springs up into place as the dialog opens. */}
      <motion.div
        className="flex flex-col gap-3"
        initial={{ scale: 0.9, opacity: 0, y: 10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 450, damping: 28 }}
      >
        <BingoCardView
          card={card}
          visibleDrawnSet={visibleDrawnSet}
          lines={result.lines}
          cardIndex={index}
          size="modal"
        />
        <GameParagraph variant="hint" tone={result.payout > 0 ? 'success' : 'muted'} className="text-center">
          {result.linesCount > 0
            ? `${result.linesCount} line${result.linesCount === 1 ? '' : 's'} · ${formatMultiplier(result.multiplier)} · +$${formatMoney(result.payout)}`
            : 'No completed lines on this card'}
        </GameParagraph>
      </motion.div>
    </GameModal>
  );
}
