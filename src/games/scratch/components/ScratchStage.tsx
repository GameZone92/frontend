import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AuthPromptHost,
  GameAsset,
  GameButton,
  GameParagraph,
  StageResultToast,
  StageStatus,
  Tile3D,
  Tilt3D,
  cn,
  formatMoney,
  formatMultiplier,
  useGameAuthed,
} from '../../core';
import { useScratchStore } from '../store/scratchStore';
import type { ScratchSymbol } from '../types';
import { multiplierFor, SYMBOL_LABEL, SYMBOL_TONE } from '../utils/scratch';
import { ScratchSymbolIcon } from './ScratchSymbolIcon';
import '../skin.css';

/** NEW CARD / SCRATCHING / WINNER / NO MATCH pill for the stage header. */
export function ScratchStatus() {
  const status = useScratchStore((s) => s.status);
  const cells = useScratchStore((s) => s.cells);
  const lastResult = useScratchStore((s) => s.lastResult);
  if (status === 'scratching') {
    const revealed = cells.filter((c) => c.revealed).length;
    return (
      <StageStatus tone="accent" live>
        Scratching · {revealed}/{cells.length || 9}
      </StageStatus>
    );
  }
  if (status !== 'resolved') return <StageStatus>New card</StageStatus>;
  return lastResult?.kind === 'win' ? (
    <StageStatus tone="win">Winner</StageStatus>
  ) : (
    <StageStatus tone="loss">No match</StageStatus>
  );
}

/** Panel colours: unscratched, open (tabs color), and matched greenish. */
const CELL = 'var(--g-surface-2)';
const REVEALED_CELL = 'oklch(0.294 0.006 214)';
const MATCHED_CELL = 'color-mix(in oklab, var(--g-mines-safe, var(--g-success)) 26%, var(--g-surface-3))';

function Foil({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        'g-scratch-foil absolute inset-0 flex items-center justify-center overflow-hidden rounded-[inherit] font-(family-name:--g-font-heading) text-(length:--g-text-3xl) [line-height:var(--tw-leading,var(--g-lh-3xl))] font-bold frame-sm:text-(length:--g-text-4xl) frame-sm:[line-height:var(--tw-leading,var(--g-lh-4xl))]',
        className,
      )}
    >
      <GameAsset
        slot="scratch-foil"
        fit="cover"
        className="absolute inset-0 size-full rounded-[inherit]"
        fallback={null}
      />
      <span className="relative">?</span>
      <span className="g-scratch-foil-bevel pointer-events-none absolute inset-0 rounded-[inherit]" />
    </div>
  );
}

export interface CellProps {
  symbol: ScratchSymbol;
  revealed: boolean;
  highlight: boolean;
  disabled: boolean;
  onClick: () => void;
}

/** One panel of the 3x3 card (store-free; also used by the fair frame). */
export function Cell({ symbol, revealed, highlight, disabled, onClick }: CellProps) {
  const tileColor = !revealed ? CELL : highlight ? MATCHED_CELL : REVEALED_CELL;
  const reduce = useReducedMotion();
  return (
    <Tile3D
      onClick={onClick}
      disabled={disabled || revealed}
      lift={5}
      radius={12}
      state={revealed ? 'sunk' : 'idle'}
      title={revealed ? `${SYMBOL_LABEL[symbol]} (×${multiplierFor(symbol)})` : 'Scratch panel'}
      aria-label={revealed ? `${SYMBOL_LABEL[symbol]} x${multiplierFor(symbol)}` : 'Scratch panel'}
      className="group aspect-square w-full disabled:cursor-default disabled:opacity-100"
      style={{
        ['--tile' as string]: tileColor,
        ...(revealed && !highlight ? { ['--g-sunk-dim' as string]: '0' } : {}),
      }}
    >
      {revealed ? (
        <div
          className={cn(
            'absolute inset-0 flex flex-col items-center justify-center gap-0.5',
            SYMBOL_TONE[symbol],
          )}
        >
          <motion.span
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.28, ease: [0.18, 0.84, 0.31, 1] }}
            className="g-scratch-symbol flex h-8 w-8 items-center justify-center frame-sm:h-11 frame-sm:w-11"
          >
            <ScratchSymbolIcon symbol={symbol} className="h-full w-full" />
          </motion.span>
          <motion.span
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.2 }}
            className="text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-bold tabular-nums"
            style={{ color: 'var(--g-scratch-ink, rgba(255, 255, 255, 0.85))' }}
          >
            ×{multiplierFor(symbol)}
          </motion.span>
        </div>
      ) : null}

      <AnimatePresence>
        {!revealed ? (
          <motion.div
            key="foil"
            className="absolute inset-0 rounded-[inherit]"
            initial={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12, scale: 1.05 }}
            transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
          >
            <Foil className="transition-[filter] group-hover:brightness-110" />
          </motion.div>
        ) : null}
      </AnimatePresence>

      {revealed && highlight ? (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute -inset-1 rounded-[15px] border-2 border-(--g-success)"
          style={{
            boxShadow:
              '0 0 14px color-mix(in oklab, var(--g-success) calc(100% * var(--g-glow)), transparent)',
          }}
          animate={reduce ? { opacity: 1 } : { opacity: [1, 0.35, 1], scale: [1, 1.04, 1] }}
          transition={reduce ? undefined : { duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
        />
      ) : null}
    </Tile3D>
  );
}


/** Decorative printed header of the card. */
function CardHeader({ total, revealed }: { total: number; revealed: number }) {
  return (
    <div className="relative mb-3 flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="g-scratch-title font-(family-name:--g-font-heading) text-(length:--g-text-xl) font-bold uppercase leading-none tracking-wide text-(--g-fg) frame-sm:text-(length:--g-text-2xl)">
          GameZone <span className="text-(--g-accent)">Scratch</span>
        </p>
        <p className="mt-2 text-(length:--g-text-2xs) font-bold uppercase tracking-[0.06em] text-(--g-fg)/55">
          Match 3 to win
        </p>
      </div>
      <span className="g-scratch-pill shrink-0 rounded-full px-2.5 py-1 text-(length:--g-text-2xs) font-bold tabular-nums text-(--g-fg)/80">
        {revealed}/{total}
      </span>
    </div>
  );
}

export function ScratchStage() {
  const isAuthed = useGameAuthed();
  const status = useScratchStore((s) => s.status);
  const cells = useScratchStore((s) => s.cells);
  const bet = useScratchStore((s) => s.bet);
  const lastResult = useScratchStore((s) => s.lastResult);
  const scratchCell = useScratchStore((s) => s.scratchCell);
  const revealAll = useScratchStore((s) => s.revealAll);
  const buyCard = useScratchStore((s) => s.buyCard);

  const [authOpen, setAuthOpen] = useState(false);

  const isIdle = status === 'idle';
  const isScratching = status === 'scratching';
  const isResolved = status === 'resolved';
  const showResult = isResolved && lastResult != null;
  const isWin = lastResult?.kind === 'win';

  const revealedCount = cells.filter((c) => c.revealed).length;
  const total = cells.length || 9;

  const handleScratch = (i: number) => {
    if (!isAuthed) {
      setAuthOpen(true);
      return;
    }
    scratchCell(i);
  };

  const handleBuy = () => {
    if (!isAuthed) {
      setAuthOpen(true);
      return;
    }
    buyCard();
  };

  const subtitle = isScratching
    ? `Scratched ${revealedCount} / ${total} — match 3 of any symbol to win`
    : showResult && lastResult
      ? isWin
        ? `Three ${SYMBOL_LABEL[lastResult.winSymbol!]}s — won $${formatMoney(lastResult.payout)} at ${formatMultiplier(lastResult.multiplier)}`
        : 'No three-of-a-kind on this card — buy another'
      : 'Buy a card and scratch all nine panels to play';

  return (
    <>
      <Tilt3D max={3} className="w-full max-w-[min(292px,80vw)] frame-sm:max-w-[400px]">
        <div className="relative w-full">
          <div className="g-scratch-card relative rounded-[22px] p-3 frame-sm:p-5">
            {/* card frame art (slot scratch-card), under the header and the grid */}
            <GameAsset
              slot="scratch-card"
              fit="fill"
              className="pointer-events-none absolute inset-0 size-full rounded-[inherit]"
              fallback={null}
            />
            <CardHeader total={total} revealed={revealedCount} />

            <div className="relative py-2 frame-sm:py-3">
              {isIdle && cells.length === 0 ? (
                <div className="grid grid-cols-3 gap-2 frame-sm:gap-3">
                  {Array.from({ length: 9 }).map((_, i) => (
                    <Tile3D
                      as="div"
                      key={i}
                      lift={5}
                      radius={12}
                      className="group relative aspect-square w-full"
                      style={{ ['--tile' as string]: CELL }}
                    >
                      <Foil />
                    </Tile3D>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2 frame-sm:gap-3">
                  {cells.map((cell, i) => (
                    <Cell
                      key={i}
                      symbol={cell.symbol}
                      revealed={cell.revealed}
                      highlight={showResult && isWin && cell.symbol === lastResult!.winSymbol}
                      disabled={!isScratching}
                      onClick={() => handleScratch(i)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
          <span
            aria-hidden
            className="g-deco mx-auto mt-4 h-5 w-[86%] rounded-[50%] frame-sm:mt-6"
            style={{
              backgroundImage:
                'radial-gradient(ellipse, oklch(0 0 0 / calc(0.55 * var(--g-shadow))), transparent 70%)',
            }}
          />
        </div>
      </Tilt3D>

      <div className="mt-2 flex min-h-11 items-center justify-center frame-sm:mt-3 frame-sm:min-h-12">
        {isScratching && revealedCount > 0 && revealedCount < total ? (
          <GameButton variant="outline" size="sm" onClick={revealAll}>
            <svg
              viewBox="0 0 24 24"
              className="size-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            Reveal all
          </GameButton>
        ) : null}
        {isResolved ? (
          <GameButton variant="bet" size="lg" onClick={handleBuy}>
            Buy another card · ${formatMoney(bet)}
          </GameButton>
        ) : null}
      </div>

      <GameParagraph
        variant="hint"
        className="mt-2 flex min-h-10 max-w-[440px] items-center justify-center px-3 text-center"
      >
        {subtitle}
      </GameParagraph>

      <StageResultToast
        show={showResult}
        resultKey={`${lastResult?.kind}-${lastResult?.multiplier}-${lastResult?.payout}`}
        tone={isWin ? 'win' : 'loss'}
        label={isWin ? 'Three of a kind' : 'No match'}
        value={`${isWin ? '+' : '−'}$${formatMoney((isWin ? lastResult?.payout : lastResult?.bet) ?? 0)}`}
        detail={isWin ? formatMultiplier(lastResult?.multiplier ?? 0) : undefined}
      />

      <AuthPromptHost open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
