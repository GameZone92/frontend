import { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  StageStatus,
  StageResultToast,
  formatMoney,
  Chip3D,
  type DepthTone,
} from '../../core';
import { useInOutStore } from '../store/inOutStore';
import type { InOutBetKey } from '../types';
import { IN_OUT_MULTIPLIERS } from '../utils/inOut';
import { InOutCardBack, InOutCardFace, InOutCardView } from './InOutCard';

const toneForStake = (a: number): DepthTone =>
  a < 10 ? 'info' : a < 50 ? 'success' : a < 250 ? 'violet' : a < 1000 ? 'danger' : 'gold';

const compactChip = (a: number): string => {
  if (a <= 0) return '0';
  if (a < 1000) return String(Math.round(a));
  if (a < 1_000_000) {
    const val = a / 1000;
    return val >= 100
      ? `${Math.round(val)}K`
      : val % 1 === 0
      ? `${val}K`
      : `${val.toFixed(1).replace(/\.0$/, '')}K`;
  }
  if (a < 1_000_000_000) {
    const val = a / 1_000_000;
    return val >= 100
      ? `${Math.round(val)}M`
      : val % 1 === 0
      ? `${val}M`
      : `${val.toFixed(1).replace(/\.0$/, '')}M`;
  }
  const val = a / 1_000_000_000;
  return val >= 100
    ? `${Math.round(val)}B`
    : val % 1 === 0
    ? `${val}B`
    : `${val.toFixed(1).replace(/\.0$/, '')}B`;
};

export function InOutStatus() {
  const status = useInOutStore((s) => s.status);
  const lastResult = useInOutStore((s) => s.lastResult);
  const winningSide = useInOutStore((s) => s.winningSide);

  if (status === 'dealing') {
    return (
      <StageStatus tone="info" live>
        Dealing…
      </StageStatus>
    );
  }

  if (status === 'settled' && winningSide) {
    const tone = lastResult?.kind === 'win' ? 'win' : 'loss';
    return <StageStatus tone={tone}>{winningSide.toUpperCase()} Won</StageStatus>;
  }

  return <StageStatus>Ready</StageStatus>;
}

export function InOutStage() {
  const status = useInOutStore((s) => s.status);
  const stakes = useInOutStore((s) => s.stakes);
  const addStake = useInOutStore((s) => s.addStake);
  const selectSide = useInOutStore((s) => s.selectSide);
  const jokerCard = useInOutStore((s) => s.jokerCard);
  const visibleDealtSteps = useInOutStore((s) => s.visibleDealtSteps);
  const winningSide = useInOutStore((s) => s.winningSide);
  const lastResult = useInOutStore((s) => s.lastResult);

  const isDealing = status === 'dealing';
  const isSettled = status === 'settled';

  const inBet = stakes.in ?? 0;
  const outBet = stakes.out ?? 0;

  const inCards = visibleDealtSteps.filter((s) => s.side === 'in');
  const outCards = visibleDealtSteps.filter((s) => s.side === 'out');

  const inScrollRef = useRef<HTMLDivElement>(null);
  const outScrollRef = useRef<HTMLDivElement>(null);

  // Auto scroll card reels smoothly to the latest dealt card
  useEffect(() => {
    if (inScrollRef.current) {
      inScrollRef.current.scrollTo({
        left: inScrollRef.current.scrollWidth,
        behavior: 'smooth',
      });
    }
  }, [inCards.length]);

  useEffect(() => {
    if (outScrollRef.current) {
      outScrollRef.current.scrollTo({
        left: outScrollRef.current.scrollWidth,
        behavior: 'smooth',
      });
    }
  }, [outCards.length]);

  const isKeyWinning = (key: InOutBetKey): boolean => {
    if (!lastResult) return false;
    const { details } = lastResult;
    if (key === 'first-card') return details.firstCardMatched;
    if (key.startsWith('range-')) return key === `range-${details.rangeWon}`;
    if (key.startsWith('color-')) return key === `color-${details.jokerColor}`;
    return false;
  };

  const inState: 'idle' | 'selected' | 'win' | 'loss' = (() => {
    if (isSettled && winningSide) {
      if (winningSide === 'in') return 'win';
      if (inBet > 0) return 'loss';
      return 'idle';
    }
    if (inBet > 0) return 'selected';
    return 'idle';
  })();

  const outState: 'idle' | 'selected' | 'win' | 'loss' = (() => {
    if (isSettled && winningSide) {
      if (winningSide === 'out') return 'win';
      if (outBet > 0) return 'loss';
      return 'idle';
    }
    if (outBet > 0) return 'selected';
    return 'idle';
  })();

  const renderSideBetButton = (key: InOutBetKey, label: string, mult: string) => {
    const bet = stakes[key] || 0;
    const isWin = isSettled && isKeyWinning(key);
    const isLoss = isSettled && bet > 0 && !isKeyWinning(key);
    const isSelected = !isSettled && bet > 0;

    const stateClass = isWin
      ? 'border-emerald-500 bg-(--g-surface-3) text-emerald-300'
      : isLoss
      ? 'border-rose-500/80 bg-(--g-surface-3) text-rose-300'
      : isSelected
      ? 'border-amber-400 bg-(--g-surface-3) text-amber-300'
      : 'border-(--g-border) bg-(--g-surface-3) hover:bg-(--g-surface-2) text-(--g-muted) hover:text-(--g-fg)';

    const multClass = isWin
      ? 'text-emerald-400'
      : isLoss
      ? 'text-rose-400'
      : isSelected
      ? 'text-amber-400'
      : 'text-(--g-muted)';

    return (
      <button
        key={key}
        type="button"
        disabled={isDealing}
        onClick={() => addStake(key)}
        className={`group relative flex h-[58px] min-h-[58px] flex-col items-center justify-center rounded-lg border p-1.5 transition-colors duration-150 select-none ${stateClass} disabled:cursor-not-allowed`}
      >
        <span className="text-[11px] font-bold">
          {label}
        </span>
        <span className={`text-[10px] font-extrabold ${multClass}`}>{mult}</span>
        <div className="flex h-4 w-full items-center justify-center">
          {bet > 0 && (
            <span
              className={`rounded px-1.5 py-0.2 text-[9px] font-bold border ${
                isWin
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                  : isLoss
                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                  : 'bg-amber-500/20 text-amber-300 border-amber-400/40'
              }`}
            >
              ${formatMoney(bet)}
            </span>
          )}
        </div>
      </button>
    );
  };

  return (
    <div className="relative flex w-full flex-col items-center gap-4 p-2 sm:p-4 select-none">
      {/* Toast popup on win/loss */}
      <StageResultToast
        show={isSettled && lastResult !== null}
        resultKey={lastResult?.details.matchingCard.id ?? ''}
        tone={lastResult?.kind === 'win' ? 'win' : 'loss'}
        label={
          lastResult?.kind === 'win'
            ? `${lastResult.details.winningSide.toUpperCase()} WON`
            : `${lastResult?.details.winningSide.toUpperCase() ?? ''} LANDED`
        }
        value={
          lastResult
            ? `${lastResult.kind === 'win' ? '+' : '−'}$${formatMoney(
                Math.abs(lastResult.profit),
              )}`
            : ''
        }
      />

      {/* Center Spotlight: Target Joker Card */}
      <div className="flex flex-col items-center justify-center">
        <div className="relative flex flex-col items-center rounded-xl border border-(--g-border)/60 bg-(--g-surface-2)/40 p-3">
          <div className="mb-1 flex items-center gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400">
              Target Joker
            </span>
            {jokerCard && (
              <span className="rounded border border-(--g-border) bg-(--g-surface-2) px-1.5 py-0.5 text-[10px] font-extrabold text-(--g-muted)">
                RANK {jokerCard.rank}
              </span>
            )}
          </div>

          <div className="flex items-center justify-center min-h-[120px] min-w-[84px]">
            {jokerCard ? (
              <motion.div
                initial={{ scale: 0.7, rotateY: 180 }}
                animate={{ scale: 1, rotateY: 0 }}
                transition={{ type: 'spring', stiffness: 280, damping: 20 }}
              >
                <InOutCardFace
                  rank={jokerCard.rank}
                  suit={jokerCard.suit}
                  size="md"
                  state={isSettled ? 'highlight' : 'none'}
                />
              </motion.div>
            ) : (
              <div className="opacity-90">
                <InOutCardBack size="md" />
              </div>
            )}
          </div>

          <div className="mt-1 text-[10px] font-medium text-slate-500">
            {isDealing
              ? `Waiting for rank ${jokerCard?.rank}…`
              : isSettled
              ? `Round completed in ${visibleDealtSteps.length} total cards (${inCards.length} IN · ${outCards.length} OUT)`
              : 'Card drawn on Deal'}
          </div>
        </div>
      </div>

      {/* Main Duel Section: IN Track & OUT Track */}
      <div className="grid w-full grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4 max-w-4xl">
        {/* IN ZONE */}
        <div
          className={`flex flex-col rounded-xl border transition-colors duration-150 overflow-hidden bg-(--g-surface-2)/40 ${
            inState === 'win'
              ? 'border-emerald-500'
              : inState === 'loss'
              ? 'border-rose-500/80'
              : inState === 'selected'
              ? 'border-amber-400'
              : 'border-(--g-border)/60'
          }`}
        >
          {/* Betting Pad Header */}
          <button
            type="button"
            disabled={isDealing}
            onClick={() => selectSide('in')}
            className="flex h-[56px] min-h-[56px] items-center justify-between p-3.5 transition-colors duration-150 cursor-pointer disabled:cursor-not-allowed text-left border-b border-(--g-border)/60 hover:bg-(--g-surface-2)/40"
          >
            <div className="flex items-center gap-3">
              <div
                className={`flex h-8 min-w-[38px] items-center justify-center px-2.5 py-1 rounded-[8px] border text-xs sm:text-sm font-extrabold leading-none ${
                  inState === 'win'
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                    : inState === 'loss'
                    ? 'bg-rose-500/20 border-rose-500/40 text-rose-300'
                    : inState === 'selected'
                    ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                    : 'border-(--g-border)/60 bg-(--g-surface-2)/60 text-(--g-muted)'
                }`}
              >
                IN
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-base font-extrabold ${
                      inState === 'win'
                        ? 'text-emerald-300'
                        : inState === 'loss'
                        ? 'text-rose-300'
                        : inState === 'selected'
                        ? 'text-white'
                        : 'text-slate-300'
                    }`}
                  >
                    INSIDE
                  </span>
                  <span
                    className={`text-xs font-bold ${
                      inState === 'win'
                        ? 'text-emerald-400'
                        : inState === 'loss'
                        ? 'text-rose-400'
                        : inState === 'selected'
                        ? 'text-amber-400'
                        : 'text-slate-400'
                    }`}
                  >
                    {IN_OUT_MULTIPLIERS.in}×
                  </span>
                </div>
                <span className="text-[11px] text-slate-400">Dealt 1st, 3rd, 5th…</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {inBet > 0 && (
                <div className="flex items-center gap-1.5">
                  <Chip3D tone={toneForStake(inBet)} size={28}>
                    {compactChip(inBet)}
                  </Chip3D>
                  <span
                    className={`text-sm font-extrabold ${
                      inState === 'win'
                        ? 'text-emerald-300'
                        : inState === 'loss'
                        ? 'text-rose-300 line-through'
                        : 'text-amber-300'
                    }`}
                  >
                    ${formatMoney(inBet)}
                  </span>
                </div>
              )}
              {inState === 'win' && (
                <span className="rounded-full bg-(--g-success) px-2.5 py-1 text-xs font-black uppercase text-slate-950">
                  WINNER
                </span>
              )}
              {inState === 'loss' && (
                <span className="rounded-full bg-rose-500/20 border border-rose-500/40 px-2.5 py-1 text-xs font-bold uppercase text-rose-300">
                  LOST
                </span>
              )}
            </div>
          </button>

          {/* Cards Dealt Reel */}
          <div
            ref={inScrollRef}
            className="flex h-[136px] min-h-[136px] max-h-[136px] items-center gap-2 px-3 overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {inCards.length === 0 ? (
              <span className="text-xs text-slate-500 italic">No cards dealt to IN yet</span>
            ) : (
              inCards.map((step) => {
                const isMatch = isSettled && winningSide === 'in' && step.card.rank === jokerCard?.rank;
                return (
                  <InOutCardView
                    key={step.card.id}
                    card={step.card}
                    isMatch={isMatch}
                    size="sm"
                  />
                );
              })
            )}
          </div>
        </div>

        {/* OUT ZONE */}
        <div
          className={`flex flex-col rounded-xl border transition-colors duration-150 overflow-hidden bg-(--g-surface-2)/40 ${
            outState === 'win'
              ? 'border-emerald-500'
              : outState === 'loss'
              ? 'border-rose-500/80'
              : outState === 'selected'
              ? 'border-amber-400'
              : 'border-(--g-border)/60'
          }`}
        >
          {/* Betting Pad Header */}
          <button
            type="button"
            disabled={isDealing}
            onClick={() => selectSide('out')}
            className="flex h-[56px] min-h-[56px] items-center justify-between p-3.5 transition-colors duration-150 cursor-pointer disabled:cursor-not-allowed text-left border-b border-(--g-border)/60 hover:bg-(--g-surface-2)/40"
          >
            <div className="flex items-center gap-3">
              <div
                className={`flex h-8 min-w-[38px] items-center justify-center px-2.5 py-1 rounded-[8px] border text-xs sm:text-sm font-extrabold leading-none ${
                  outState === 'win'
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                    : outState === 'loss'
                    ? 'bg-rose-500/20 border-rose-500/40 text-rose-300'
                    : outState === 'selected'
                    ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                    : 'border-(--g-border)/60 bg-(--g-surface-2)/60 text-(--g-muted)'
                }`}
              >
                OUT
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-base font-extrabold ${
                      outState === 'win'
                        ? 'text-emerald-300'
                        : outState === 'loss'
                        ? 'text-rose-300'
                        : outState === 'selected'
                        ? 'text-white'
                        : 'text-slate-300'
                    }`}
                  >
                    OUTSIDE
                  </span>
                  <span
                    className={`text-xs font-bold ${
                      outState === 'win'
                        ? 'text-emerald-400'
                        : outState === 'loss'
                        ? 'text-rose-400'
                        : outState === 'selected'
                        ? 'text-amber-400'
                        : 'text-slate-400'
                    }`}
                  >
                    {IN_OUT_MULTIPLIERS.out}×
                  </span>
                </div>
                <span className="text-[11px] text-slate-400">Dealt 2nd, 4th, 6th…</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {outBet > 0 && (
                <div className="flex items-center gap-1.5">
                  <Chip3D tone={toneForStake(outBet)} size={28}>
                    {compactChip(outBet)}
                  </Chip3D>
                  <span
                    className={`text-sm font-extrabold ${
                      outState === 'win'
                        ? 'text-emerald-300'
                        : outState === 'loss'
                        ? 'text-rose-300 line-through'
                        : 'text-amber-300'
                    }`}
                  >
                    ${formatMoney(outBet)}
                  </span>
                </div>
              )}
              {outState === 'win' && (
                <span className="rounded-full bg-(--g-success) px-2.5 py-1 text-xs font-black uppercase text-slate-950">
                  WINNER
                </span>
              )}
              {outState === 'loss' && (
                <span className="rounded-full bg-rose-500/20 border border-rose-500/40 px-2.5 py-1 text-xs font-bold uppercase text-rose-300">
                  LOST
                </span>
              )}
            </div>
          </button>

          {/* Cards Dealt Reel */}
          <div
            ref={outScrollRef}
            className="flex h-[136px] min-h-[136px] max-h-[136px] items-center gap-2 px-3 overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {outCards.length === 0 ? (
              <span className="text-xs text-slate-500 italic">No cards dealt to OUT yet</span>
            ) : (
              outCards.map((step) => {
                const isMatch = isSettled && winningSide === 'out' && step.card.rank === jokerCard?.rank;
                return (
                  <InOutCardView
                    key={step.card.id}
                    card={step.card}
                    isMatch={isMatch}
                    size="sm"
                  />
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Side Bets Accordion / Tray */}
      <div className="w-full max-w-4xl flex flex-col gap-2 rounded-xl border border-(--g-border)/60 bg-(--g-surface-2)/40 p-3">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
            Side Bets & High Multipliers
          </span>
          <span className="text-[10px] text-slate-500">Click any zone to stake</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2">
          {renderSideBetButton('first-card', '1st Card', `${IN_OUT_MULTIPLIERS['first-card'].toFixed(1)}×`)}
          {renderSideBetButton('range-1-5', '1 - 5', `${IN_OUT_MULTIPLIERS['range-1-5'].toFixed(1)}×`)}
          {renderSideBetButton('range-6-10', '6 - 10', `${IN_OUT_MULTIPLIERS['range-6-10'].toFixed(1)}×`)}
          {renderSideBetButton('range-11-15', '11 - 15', `${IN_OUT_MULTIPLIERS['range-11-15'].toFixed(1)}×`)}
          {renderSideBetButton('range-16-25', '16 - 25', `${IN_OUT_MULTIPLIERS['range-16-25'].toFixed(1)}×`)}
          {renderSideBetButton('range-26+', '26+ Cards', `${IN_OUT_MULTIPLIERS['range-26+'].toFixed(1)}×`)}
          {renderSideBetButton('color-red', 'Red Joker', `${IN_OUT_MULTIPLIERS['color-red']}×`)}
          {renderSideBetButton('color-black', 'Black Joker', `${IN_OUT_MULTIPLIERS['color-black']}×`)}
        </div>
      </div>
    </div>
  );
}
