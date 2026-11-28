import { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn, formatMoney, useGameAuthed, useGameBalance } from '../../core';
import { useDoubleStore } from '../store/doubleStore';
import type { DoubleColor, DoubleLiveBet } from '../types';
import { PAYOUT_BY_COLOR, colorLabel } from '../utils/double';

interface BoardConfig {
  color: DoubleColor;
  title: string;
  rangeHint: string;
  payoutMultiplier: number;
  multiplierText: string;
  badgeClass: string;
  glowLineClass: string;
  ambientGradient: string;
  selectedRingClass: string;
  winGlowClass: string;
  buttonClass: string;
}

const BOARDS: BoardConfig[] = [
  {
    color: 'red',
    title: 'RED',
    rangeHint: '1 to 7',
    payoutMultiplier: PAYOUT_BY_COLOR.red,
    multiplierText: '2X',
    badgeClass: 'bg-(--g-danger)/15 text-(--g-danger) border border-(--g-danger)/40 shadow-[0_0_10px_color-mix(in_oklab,var(--g-danger)_25%,transparent)]',
    glowLineClass: 'from-transparent via-(--g-danger) to-transparent shadow-[0_0_8px_color-mix(in_oklab,var(--g-danger)_60%,transparent)]',
    ambientGradient: 'from-(--g-danger)/12 via-(--g-danger)/3 to-transparent',
    selectedRingClass: 'ring-1 ring-(--g-danger)/60 border-(--g-danger)/50 shadow-[0_4px_20px_color-mix(in_oklab,var(--g-danger)_20%,transparent)]',
    winGlowClass: 'ring-2 ring-(--g-danger) border-(--g-danger) shadow-[0_0_32px_color-mix(in_oklab,var(--g-danger)_45%,transparent)]',
    buttonClass: 'bg-(--g-danger) hover:opacity-90 text-(--g-fg) font-bold shadow-[0_2px_14px_color-mix(in_oklab,var(--g-danger)_40%,transparent)] active:scale-[0.98]',
  },
  {
    color: 'green',
    title: 'GREEN',
    rangeHint: '0 (Zero)',
    payoutMultiplier: PAYOUT_BY_COLOR.green,
    multiplierText: '14X',
    badgeClass: 'bg-(--g-success)/15 text-(--g-success) border border-(--g-success)/40 shadow-[0_0_10px_color-mix(in_oklab,var(--g-success)_30%,transparent)]',
    glowLineClass: 'from-transparent via-(--g-success) to-transparent shadow-[0_0_8px_color-mix(in_oklab,var(--g-success)_60%,transparent)]',
    ambientGradient: 'from-(--g-success)/12 via-(--g-success)/3 to-transparent',
    selectedRingClass: 'ring-1 ring-(--g-success)/60 border-(--g-success)/50 shadow-[0_4px_20px_color-mix(in_oklab,var(--g-success)_20%,transparent)]',
    winGlowClass: 'ring-2 ring-(--g-success) border-(--g-success) shadow-[0_0_32px_color-mix(in_oklab,var(--g-success)_50%,transparent)]',
    buttonClass: 'bg-(--g-success) hover:opacity-90 text-(--g-success-fg) font-black shadow-[0_2px_14px_color-mix(in_oklab,var(--g-success)_45%,transparent)] active:scale-[0.98]',
  },
  {
    color: 'black',
    title: 'BLACK',
    rangeHint: '8 to 14',
    payoutMultiplier: PAYOUT_BY_COLOR.black,
    multiplierText: '2X',
    badgeClass: 'bg-(--g-surface-3) text-(--g-fg) border border-(--g-border) shadow-sm',
    glowLineClass: 'from-transparent via-(--g-border) to-transparent',
    ambientGradient: 'from-white/[0.04] via-transparent to-transparent',
    selectedRingClass: 'ring-1 ring-(--g-fg)/40 border-(--g-border) shadow-[0_4px_20px_rgba(0,0,0,0.5)]',
    winGlowClass: 'ring-2 ring-(--g-fg)/70 border-white/60 shadow-[0_0_24px_rgba(255,255,255,0.2)]',
    buttonClass: 'bg-(--g-surface-2) hover:bg-(--g-surface-3) text-(--g-fg) border border-(--g-border) shadow-[0_2px_10px_rgba(0,0,0,0.3)] active:scale-[0.98]',
  },
];

interface BetCardProps {
  config: BoardConfig;
  bets: DoubleLiveBet[];
  isSelected: boolean;
  isWinning: boolean;
  isBettingOpen: boolean;
  isRolling: boolean;
  isSubmitting: boolean;
  insufficient: boolean;
  betInput: number;
  onSelect: (c: DoubleColor) => void;
  onPlaceBet: (c: DoubleColor) => void;
}

function BetCard({
  config,
  bets,
  isSelected,
  isWinning,
  isBettingOpen,
  isRolling,
  isSubmitting,
  insufficient,
  betInput,
  onSelect,
  onPlaceBet,
}: BetCardProps) {
  const sortedBets = useMemo(() => {
    return bets.slice().sort((a, b) => (b.isUser ? 1 : 0) - (a.isUser ? 1 : 0));
  }, [bets]);

  const totalBets = useMemo(
    () => bets.reduce((sum, b) => sum + (Number.isFinite(b.amount) ? b.amount : 0), 0),
    [bets],
  );

  const userBet = bets.find((b) => b.isUser);

  return (
    <div
      onClick={() => onSelect(config.color)}
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-(--g-radius-lg) transition-all duration-200 select-none cursor-pointer',
        'border border-(--g-border)/60 bg-(--g-surface) hover:border-(--g-border) shadow-md',
        isSelected && !isWinning && config.selectedRingClass,
        isWinning && config.winGlowClass,
      )}
    >
      {/* Ambient background glow from top */}
      <div
        className={cn(
          'pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b',
          config.ambientGradient,
        )}
      />
      {/* Header: Multiplier Pill, Color Title & Range */}
      <div className="relative flex items-center justify-between px-4 pt-3.5 pb-2">
        <div className="flex items-center gap-2">
          {/* Multiplier Badge */}
          <span
            className={cn(
              'inline-flex items-center justify-center rounded-[6px] px-2 py-0.5 font-mono text-xs font-black tracking-wide',
              config.badgeClass,
            )}
          >
            {config.multiplierText}
          </span>
          <div className="flex flex-col">
            <span className="font-(family-name:--g-font-heading) text-xs font-bold tracking-wide text-(--g-fg) uppercase frame-sm:text-sm">
              {config.title}
            </span>
            <span className="text-[10px] font-medium text-(--g-muted)">
              {config.rangeHint}
            </span>
          </div>
        </div>

        {/* Bets summary stats */}
        <div className="flex flex-col items-end">
          <span className="font-mono text-xs font-bold tabular-nums text-(--g-fg)">
            {totalBets === 0 ? '$0.00' : `$${formatMoney(totalBets)}`}
          </span>
          <span className="text-[10px] font-medium text-(--g-muted)">
            {bets.length} {bets.length === 1 ? 'Bet' : 'Bets'}
          </span>
        </div>
      </div>

      {/* Glowing Horizontal Line */}
      <div className="relative w-full px-3">
        <div className={cn('h-[1.5px] w-full bg-gradient-to-r', config.glowLineClass)} />
      </div>

      {/* Content Area: Empty State vs Live Bets List */}
      <div className="relative flex flex-1 flex-col justify-center px-3 py-2.5 min-h-[140px]">
        {bets.length === 0 ? (
          /* Sleek Minimal Empty State */
          <div className="flex flex-1 flex-col items-center justify-center py-4 text-center">
            <div className="flex size-9 items-center justify-center rounded-full border border-(--g-border)/60 bg-(--g-input) text-(--g-muted) shadow-inner">
              <svg viewBox="0 0 24 24" className="size-4 fill-current opacity-60">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" fill="none" />
                <path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
              </svg>
            </div>
            <p className="mt-2 text-xs font-medium text-(--g-muted)">
              No bets yet
            </p>
            <p className="text-[10px] text-(--g-muted)/60">
              Bet on {colorLabel(config.color)} ({config.multiplierText})
            </p>
          </div>
        ) : (
          /* Live Bets List with smooth scrolling */
          <div className="flex flex-col gap-1.5 max-h-[150px] overflow-y-auto pr-1 no-scrollbar">
            <AnimatePresence initial={false}>
              {sortedBets.map((bet) => {
                const isWon = bet.status === 'won';
                const isLost = bet.status === 'lost';
                return (
                  <motion.div
                    key={bet.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.16 }}
                    className={cn(
                      'flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 transition-colors',
                      bet.isUser
                        ? 'border border-(--g-success)/50 bg-(--g-success)/10 shadow-sm'
                        : 'border border-(--g-border)/50 bg-(--g-input)/70',
                      isWon && 'border-(--g-success) bg-(--g-success)/20',
                      isLost && 'opacity-50 bg-transparent',
                    )}
                  >
                    {/* User info */}
                    <div className="flex min-w-0 items-center gap-2">
                      <div
                        className={cn(
                          'flex size-5.5 shrink-0 items-center justify-center rounded-full text-[9px] font-black text-white shadow-xs',
                          bet.avatarBg ?? 'bg-indigo-600',
                          bet.isUser && 'ring-1 ring-(--g-success)',
                        )}
                      >
                        {bet.isUser ? '★' : bet.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="truncate text-xs font-medium text-(--g-fg)">
                          {bet.name}
                        </span>
                        {bet.isUser && (
                          <span className="shrink-0 rounded bg-(--g-success)/25 px-1 py-0.2 text-[8px] font-black tracking-wide text-(--g-success) uppercase">
                            You
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Bet amount & payout */}
                    <div className="flex items-center gap-1.5 font-mono text-xs tabular-nums shrink-0">
                      <span className="text-(--g-muted)">${formatMoney(bet.amount)}</span>
                      {isWon ? (
                        <span className="rounded bg-(--g-success)/20 px-1 py-0.2 font-bold text-(--g-success)">
                          +${formatMoney(bet.payout)}
                        </span>
                      ) : isLost ? (
                        <span className="text-(--g-muted)/60 line-through">
                          -${formatMoney(bet.amount)}
                        </span>
                      ) : null}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Direct Action Bet Button on each card */}
      <div className="relative border-t border-(--g-border)/40 p-2.5">
        <button
          type="button"
          disabled={!isBettingOpen || isSubmitting || insufficient}
          onClick={(e) => {
            e.stopPropagation();
            void onPlaceBet(config.color);
          }}
          className={cn(
            'flex w-full items-center justify-center gap-1.5 rounded-lg py-2 px-3 text-xs font-bold transition-all select-none',
            !isBettingOpen
              ? 'bg-(--g-surface-2) text-(--g-muted) cursor-not-allowed border border-(--g-border)/50'
              : insufficient
              ? 'bg-amber-500/20 text-amber-300 cursor-not-allowed border border-amber-500/30'
              : config.buttonClass,
          )}
        >
          {isSubmitting && isSelected ? (
            <span className="flex items-center gap-1.5">
              <span className="size-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
              Placing…
            </span>
          ) : isRolling ? (
            'Rolling…'
          ) : !isBettingOpen ? (
            isWinning ? (
              '🎉 WINNER!'
            ) : (
              'Next Round Soon…'
            )
          ) : insufficient ? (
            'Insufficient Balance'
          ) : userBet ? (
            `✓ Bet Placed ($${formatMoney(userBet.amount)}) · Add More`
          ) : (
            `Bet on ${colorLabel(config.color)} · $${formatMoney(betInput)}`
          )}
        </button>
      </div>
    </div>
  );
}

/**
 * Three Multiplayer Betting Boards for Double (matching CSGOEmpire / Stake):
 * - Win 2X (Red: 1-7)
 * - Win 14X (Green: 0)
 * - Win 2X (Black: 8-14)
 */
export function DoubleBetBoards() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();
  const pickColor = useDoubleStore((s) => s.pickColor);
  const setPickColor = useDoubleStore((s) => s.setPickColor);
  const liveBets = useDoubleStore((s) => s.liveBets);
  const status = useDoubleStore((s) => s.status);
  const lastResult = useDoubleStore((s) => s.lastResult);
  const betInput = useDoubleStore((s) => s.betInput);
  const isSubmitting = useDoubleStore((s) => s.isSubmitting);
  const placeBet = useDoubleStore((s) => s.placeBet);

  const isBettingOpen = status === 'betting';
  const isRolling = status === 'rolling';
  const isResolved = status === 'resolved';
  const insufficient = isAuthed && betInput > balance;

  const betsByColor = useMemo(() => {
    const map: Record<DoubleColor, DoubleLiveBet[]> = {
      red: [],
      green: [],
      black: [],
    };
    for (const b of liveBets) {
      if (map[b.color]) {
        map[b.color].push(b);
      }
    }
    return map;
  }, [liveBets]);

  return (
    <section aria-label="Double live bet boards" className="w-full">
      <div className="grid grid-cols-1 gap-3 frame-sm:gap-4 frame-md:grid-cols-3">
        {BOARDS.map((config) => {
          const isSelected = pickColor === config.color;
          const isWinning = isResolved && lastResult?.rolledColor === config.color;
          const bets = betsByColor[config.color] ?? [];

          return (
            <BetCard
              key={config.color}
              config={config}
              bets={bets}
              isSelected={isSelected}
              isWinning={isWinning}
              isBettingOpen={isBettingOpen}
              isRolling={isRolling}
              isSubmitting={isSubmitting}
              insufficient={insufficient}
              betInput={betInput}
              onSelect={setPickColor}
              onPlaceBet={(color) => {
                setPickColor(color);
                void placeBet(color, betInput);
              }}
            />
          );
        })}
      </div>
    </section>
  );
}
