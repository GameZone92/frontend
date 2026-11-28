import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  StageResultToast,
  StageStatus,
  cn,
  formatMoney,
} from '../../core';
import { useParityStore } from '../store/parityStore';
import type { ParityBetType, ParityNumber } from '../types';
import { buildContinuousRoad, getParityColors } from '../utils/parity';
import { useSound } from '../hooks/useSound';
import { RocketIcon } from './RocketIcon';

const NUMBER_ROW_TOP = [1, 2, 3, 4, 5] as const;
const NUMBER_ROW_BOTTOM = [6, 7, 8, 9, 0] as const;
const NUMBERS_ORDER = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0] as const;

const BASELINE_1000_STATS = {
  green: 458,
  red: 454,
  violet: 104,
  numCounts: {
    1: 114,
    2: 116,
    3: 116,
    4: 112,
    5: 52,
    6: 118,
    7: 116,
    8: 114,
    9: 116,
    0: 52,
  } as Record<number, number>,
};

export function ParityStatus() {
  const status = useParityStore((s) => s.status);
  const timeLeft = useParityStore((s) => s.timeLeft);
  const periodId = useParityStore((s) => s.periodId);

  if (status === 'revealing') {
    return (
      <StageStatus tone="gold" live>
        Drawing…
      </StageStatus>
    );
  }

  if (status === 'locked') {
    return (
      <StageStatus tone="loss" live>
        Locked · {timeLeft}s
      </StageStatus>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <StageStatus tone="win" live>
        {timeLeft}s
      </StageStatus>
      <span className="hidden font-mono text-xs font-semibold text-(--g-muted) frame-sm:inline">
        #{periodId.slice(-6)}
      </span>
    </div>
  );
}

export function ParityRecentRoad() {
  const road = useParityStore((s) => s.road);
  const recent = useMemo(() => road.slice(0, 10), [road]);

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-none">
      {recent.map((item) => {
        const isZero = item.number === 0;
        const isFive = item.number === 5;
        const isRed = item.colors.includes('red') && !isZero;

        let bg = 'bg-emerald-500';
        if (isZero) bg = 'bg-[linear-gradient(135deg,#8b5cf6_50%,#ef4444_50%)]';
        else if (isFive) bg = 'bg-[linear-gradient(135deg,#8b5cf6_50%,#10b981_50%)]';
        else if (isRed) bg = 'bg-rose-500';

        return (
          <div
            key={item.id}
            title={`#${item.periodId}: ${item.number} (${item.colors.join('+')})`}
            className={cn(
              'flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-black text-white shadow-sm ring-1 ring-white/20 select-none',
              bg,
            )}
          >
            {item.number}
          </div>
        );
      })}
    </div>
  );
}

function FlyingChipGraphic({ isGold = false }: { isGold?: boolean }) {
  if (isGold) {
    return (
      <svg
        viewBox="0 0 32 32"
        className="size-6 drop-shadow-[0_2px_8px_rgba(251,191,36,0.6)] select-none pointer-events-none"
      >
        <circle cx="16" cy="16" r="14" fill="#d97706" stroke="#fef08a" strokeWidth="2" />
        <circle cx="16" cy="16" r="10.5" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="3 2" />
        <circle cx="16" cy="16" r="6" fill="#b45309" stroke="#fde68a" strokeWidth="1" />
        <circle cx="16" cy="16" r="3" fill="#fbbf24" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 32 32"
      className="size-6 drop-shadow-[0_2px_8px_rgba(20,184,166,0.6)] select-none pointer-events-none"
    >
      <circle cx="16" cy="16" r="14" fill="#0d9488" stroke="#5eead4" strokeWidth="2" />
      <circle cx="16" cy="16" r="10.5" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="3 2" />
      <circle cx="16" cy="16" r="6" fill="#134e4a" stroke="#2dd4bf" strokeWidth="1" />
      <circle cx="16" cy="16" r="3" fill="#14b8a6" />
    </svg>
  );
}

function getChipFlyCoordinates(betType: ParityBetType): { startX: number; startY: number } {
  if (betType === 'green') return { startX: -60, startY: -55 };
  if (betType === 'violet') return { startX: 0, startY: -65 };
  if (betType === 'red') return { startX: 60, startY: -55 };

  const num = typeof betType === 'number' ? betType : Number(betType);
  if (num === 1 || num === 6) return { startX: -45, startY: -45 };
  if (num === 2 || num === 7) return { startX: -25, startY: -45 };
  if (num === 3 || num === 8) return { startX: 0, startY: -50 };
  if (num === 4 || num === 9) return { startX: 25, startY: -45 };
  if (num === 5 || num === 0) return { startX: 45, startY: -45 };

  return { startX: 0, startY: -45 };
}

interface FlyingChipItem {
  id: string;
  target: ParityBetType;
  isYou: boolean;
}

function TargetFlyingChips({
  betType,
  chips,
}: {
  betType: ParityBetType;
  chips: FlyingChipItem[];
}) {
  const targetChips = chips.filter((c) => c.target === betType);
  if (targetChips.length === 0) return null;

  const { startX, startY } = getChipFlyCoordinates(betType);

  return (
    <>
      {targetChips.map((chip) => (
        <motion.div
          key={chip.id}
          initial={{ x: startX, y: startY, opacity: 0, scale: 0.6, rotate: -25 }}
          animate={{
            x: 0,
            y: 0,
            opacity: [0, 1, 1, 0],
            scale: [0.6, 1.15, 1, 0.35],
            rotate: 0,
          }}
          transition={{
            duration: 0.55,
            ease: [0.25, 1, 0.5, 1],
            times: [0, 0.15, 0.8, 1],
          }}
          className="pointer-events-none absolute inset-0 z-30 select-none flex items-center justify-center"
        >
          <FlyingChipGraphic isGold={chip.isYou} />
        </motion.div>
      ))}
    </>
  );
}

export function ParityStage() {
  const status = useParityStore((s) => s.status);
  const timeLeft = useParityStore((s) => s.timeLeft);
  const periodId = useParityStore((s) => s.periodId);
  const bets = useParityStore((s) => s.bets);
  const addBet = useParityStore((s) => s.addBet);
  const drawNow = useParityStore((s) => s.drawNow);
  const winningNumber = useParityStore((s) => s.winningNumber);
  const revealingNumber = useParityStore((s) => s.revealingNumber);
  const lastResult = useParityStore((s) => s.lastResult);
  const road = useParityStore((s) => s.road);
  const tableBets = useParityStore((s) => s.tableBets);
  const betInput = useParityStore((s) => s.betInput);

  const { playChip } = useSound();
  const [activeTab, setActiveTab] = useState<'continuous' | 'record' | 'probability'>('probability');

  const [flyingChips, setFlyingChips] = useState<FlyingChipItem[]>([]);

  const spawnFlyingChip = useCallback((target: ParityBetType, isYou: boolean) => {
    const id = `${target}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setFlyingChips((prev) => [...prev.slice(-15), { id, target, isYou }]);

    setTimeout(() => {
      setFlyingChips((prev) => prev.filter((c) => c.id !== id));
    }, 700);
  }, []);

  const handleBetClick = (betType: ParityBetType) => {
    if (status !== 'betting') return;
    const ok = addBet(betType, betInput);
    if (ok) {
      playChip();
      spawnFlyingChip(betType, true);
    }
  };

  const prevTableBetsLengthRef = useRef(tableBets.length);
  useEffect(() => {
    if (status === 'betting') {
      if (tableBets.length > prevTableBetsLengthRef.current) {
        const newlyAdded = tableBets.slice(prevTableBetsLengthRef.current);
        newlyAdded.forEach((b) => {
          if (!b.isYou) {
            spawnFlyingChip(b.betType, false);
          }
        });
      }
    }
    prevTableBetsLengthRef.current = tableBets.length;
  }, [tableBets, status, spawnFlyingChip]);

  const currentDisplayNumber = status === 'revealing' ? revealingNumber : winningNumber ?? 7;
  const currentColors = getParityColors(currentDisplayNumber);

  const isZero = currentDisplayNumber === 0;
  const isFive = currentDisplayNumber === 5;
  const isRed = currentColors.includes('red') && !isZero;

  let heroBallBg = 'bg-emerald-500';
  let heroBallShadow = 'shadow-[0_0_36px_rgba(16,185,129,0.35)]';
  if (isZero) {
    heroBallBg = 'bg-[linear-gradient(135deg,#8b5cf6_50%,#ef4444_50%)]';
    heroBallShadow = 'shadow-[0_0_36px_rgba(139,92,246,0.45)]';
  } else if (isFive) {
    heroBallBg = 'bg-[linear-gradient(135deg,#8b5cf6_50%,#10b981_50%)]';
    heroBallShadow = 'shadow-[0_0_36px_rgba(139,92,246,0.45)]';
  } else if (isRed) {
    heroBallBg = 'bg-rose-500';
    heroBallShadow = 'shadow-[0_0_36px_rgba(239,68,68,0.35)]';
  }

  const isLocked = status === 'locked' || status === 'revealing';
  const isLightningActive = timeLeft <= 7 && (status === 'betting' || status === 'locked' || status === 'revealing');

  // Digital countdown box calculations
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const minStr = String(minutes).padStart(2, '0');
  const secStr = String(seconds).padStart(2, '0');

  // Realistic Probability stats matching the 1000 times design
  const probStats = useMemo(() => {
    let greenCount = BASELINE_1000_STATS.green;
    let redCount = BASELINE_1000_STATS.red;
    let violetCount = BASELINE_1000_STATS.violet;
    const numCounts: Record<number, number> = { ...BASELINE_1000_STATS.numCounts };

    road.forEach((r) => {
      if (r.colors.includes('green')) greenCount++;
      if (r.colors.includes('red')) redCount++;
      if (r.colors.includes('violet')) violetCount++;
      numCounts[r.number] = (numCounts[r.number] ?? 0) + 1;
    });

    return {
      greenCount,
      redCount,
      violetCount,
      numCounts,
    };
  }, [road]);

  const maxBarCount = Math.max(probStats.greenCount, probStats.redCount, probStats.violetCount, 1);

  const uniquePlayers = useMemo(() => {
    return new Set(tableBets.map((b) => b.userId)).size;
  }, [tableBets]);

  // Total stakes per target across all players on the table (including other users and yourself)
  const targetStakes = useMemo(() => {
    const map: Partial<Record<ParityBetType, { total: number; myBet: number }>> = {};

    tableBets.forEach((b) => {
      const prev = map[b.betType] ?? { total: 0, myBet: 0 };
      prev.total = Math.round((prev.total + b.amount) * 100) / 100;
      if (b.isYou) {
        prev.myBet = Math.round((prev.myBet + b.amount) * 100) / 100;
      }
      map[b.betType] = prev;
    });

    Object.entries(bets).forEach(([key, stake]) => {
      if (stake == null || stake <= 0) return;
      const betType: ParityBetType = isNaN(Number(key))
        ? (key as ParityBetType)
        : (Number(key) as ParityNumber);
      const prev = map[betType] ?? { total: 0, myBet: 0 };
      if (prev.myBet === 0) {
        prev.myBet = stake;
        prev.total = Math.round((prev.total + stake) * 100) / 100;
      }
      map[betType] = prev;
    });

    return map;
  }, [tableBets, bets]);

  const periodSeq = useParityStore((s) => s.periodSeq);
  const recordScrollRef = useRef<HTMLDivElement>(null);
  const continuousScrollRef = useRef<HTMLDivElement>(null);

  // Continuous Tab: Streak road where consecutive same-color rounds drop vertically down the same column
  const continuousColumns = useMemo(() => {
    return buildContinuousRoad(road, 60);
  }, [road]);

  useEffect(() => {
    if (activeTab === 'continuous' && continuousScrollRef.current) {
      continuousScrollRef.current.scrollLeft = continuousScrollRef.current.scrollWidth;
    }
  }, [activeTab, road.length]);
 
  const { mainRecordItems, fadedRecordItems } = useMemo(() => {
    const main = road.slice(0, 41).reverse();
    const faded = road.slice(41, 62).reverse();
    return { mainRecordItems: main, fadedRecordItems: faded };
  }, [road]);

  useEffect(() => {
    if (activeTab === 'record' && recordScrollRef.current) {
      recordScrollRef.current.scrollLeft = recordScrollRef.current.scrollWidth;
    }
  }, [activeTab, periodSeq, road.length]);

  return (
    <div className="relative flex w-full flex-col gap-3 py-1">
      {/* Result Toast */}
      {lastResult && (
        <StageResultToast
          show={status === 'settled'}
          resultKey={`${lastResult.winningNumber}-${lastResult.totalPayout}`}
          tone={lastResult.kind === 'win' ? 'win' : lastResult.kind === 'push' ? 'push' : 'loss'}
          label={
            lastResult.kind === 'win'
              ? 'Winning Round'
              : lastResult.kind === 'push'
              ? 'Push Round'
              : 'Round Missed'
          }
          value={
            lastResult.kind === 'win'
              ? `+$${formatMoney(lastResult.netProfit)}`
              : lastResult.kind === 'push'
              ? '$0.00'
              : `-$${formatMoney(lastResult.totalStake)}`
          }
          detail={`Landed ${lastResult.winningNumber} (${lastResult.winningColors.join('/')})`}
        />
      )}

      {/* Top Header Bar: Period ID · Active Players Pill · Digital Flip Countdown */}
      <div className="flex w-full flex-col gap-2.5 rounded-2xl border border-(--g-border) bg-(--g-surface-2)/70 p-3 sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-2.5 backdrop-blur-sm">
        {/* Row 1 on mobile: Period ID (desktop: Left) */}
        <div className="flex items-center">
          <span className="font-mono text-xs sm:text-sm font-black text-white tracking-wide">
            {periodId}
          </span>
        </div>

        {/* Row 2 on mobile: Live Players Pill + Digital Countdown Timer (desktop: distributed via sm:contents) */}
        <div className="flex items-center justify-between sm:contents">
          {/* Center on desktop: Live Players Pill */}
          <div className="flex items-center gap-1.5 rounded-full border border-(--g-border) bg-(--g-surface-3) px-3 py-1 shadow-sm">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
            </span>
            <span className="text-xs font-black text-white">{uniquePlayers}</span>
            <svg viewBox="0 0 20 20" fill="currentColor" className="size-3.5 text-(--g-muted)">
              <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
            </svg>
          </div>

          {/* Right on desktop: Digital Countdown Timer [0][0] : [1][2] */}
          <div className="flex items-center gap-1.5 font-mono text-base font-black">
            <div className="flex gap-0.5">
              <span className="flex size-7 items-center justify-center rounded-lg border border-(--g-border) bg-(--g-surface-3) text-white shadow-inner">
                {minStr[0]}
              </span>
              <span className="flex size-7 items-center justify-center rounded-lg border border-(--g-border) bg-(--g-surface-3) text-white shadow-inner">
                {minStr[1]}
              </span>
            </div>
            <span className="text-(--g-muted) font-bold">:</span>
            <div className="flex gap-0.5">
              <span
                className={cn(
                  'flex size-7 items-center justify-center rounded-lg border border-(--g-border) text-white shadow-inner',
                  isLocked ? 'bg-rose-950/80 text-rose-400 border-rose-500/50 animate-pulse' : 'bg-(--g-surface-3)',
                )}
              >
                {secStr[0]}
              </span>
              <span
                className={cn(
                  'flex size-7 items-center justify-center rounded-lg border border-(--g-border) text-white shadow-inner',
                  isLocked ? 'bg-rose-950/80 text-rose-400 border-rose-500/50 animate-pulse' : 'bg-(--g-surface-3)',
                )}
              >
                {secStr[1]}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Result Banner (when drawing or settled) */}
      {(status === 'revealing' || status === 'settled') && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between rounded-xl border border-purple-500/30 bg-purple-950/20 px-4 py-2"
        >
          <div className="flex items-center gap-3">
            <div
              className={cn(
                'flex size-10 items-center justify-center rounded-full text-lg font-black text-white ring-2 ring-white/20',
                heroBallBg,
                heroBallShadow,
              )}
            >
              {currentDisplayNumber}
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                {status === 'revealing' ? 'Drawing Result…' : `Winning Ball: ${currentDisplayNumber}`}
              </span>
              <span className="text-[10px] font-semibold text-(--g-muted)">
                {currentColors.join(' + ').toUpperCase()}
              </span>
            </div>
          </div>
          {status === 'revealing' && (
            <span className="text-xs font-black text-amber-400 animate-pulse">SUSPENSE</span>
          )}
        </motion.div>
      )}

      {/* 3 Color Buttons with Rocket Ships (Join Green, Join Violet, Join Red) */}
      <div className="grid grid-cols-3 gap-3">
        {/* JOIN GREEN */}
        {(() => {
          const stakeInfo = targetStakes.green;
          const hasBet = stakeInfo != null && stakeInfo.total > 0;
          const hasMyBet = stakeInfo != null && stakeInfo.myBet > 0;

          return (
            <button
              type="button"
              disabled={isLocked}
              onClick={() => handleBetClick('green')}
              className={cn(
                'group relative flex flex-col items-center justify-center gap-1.5 rounded-2xl border p-4 transition-all select-none',
                'bg-emerald-950/40 border-emerald-500/30 hover:border-emerald-500/70 hover:bg-emerald-900/40 active:scale-[0.98]',
                hasMyBet ? 'ring-2 ring-emerald-400 border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.35)]' : '',
                hasBet && !hasMyBet && 'border-emerald-500/60 shadow-[0_0_12px_rgba(16,185,129,0.2)]',
                isLocked && 'opacity-60 cursor-not-allowed',
              )}
            >
              <RocketIcon color="green" className="size-12 drop-shadow transition-transform group-hover:scale-105" />
              <TargetFlyingChips betType="green" chips={flyingChips} />

              <div className="flex flex-col items-center">
                <span className="text-sm font-black uppercase tracking-wider text-emerald-400">
                  Join Green
                </span>
                <span className="text-xs font-bold text-emerald-300/80">
                  1.96X
                </span>
              </div>

              {hasBet && (
                <span
                  className={cn(
                    'absolute -top-2.5 z-10 flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-mono font-bold shadow-md select-none',
                    hasMyBet
                      ? 'bg-amber-400 text-slate-950 ring-1 ring-amber-300'
                      : 'bg-slate-900/95 border border-white/20 text-white',
                  )}
                >
                  {formatMoney(stakeInfo.total)}
                </span>
              )}
            </button>
          );
        })()}

        {/* JOIN VIOLET */}
        {(() => {
          const stakeInfo = targetStakes.violet;
          const hasBet = stakeInfo != null && stakeInfo.total > 0;
          const hasMyBet = stakeInfo != null && stakeInfo.myBet > 0;

          return (
            <button
              type="button"
              disabled={isLocked}
              onClick={() => handleBetClick('violet')}
              className={cn(
                'group relative flex flex-col items-center justify-center gap-1.5 rounded-2xl border p-4 transition-all select-none',
                'bg-purple-950/40 border-purple-500/30 hover:border-purple-500/70 hover:bg-purple-900/40 active:scale-[0.98]',
                hasMyBet ? 'ring-2 ring-purple-400 border-purple-400 shadow-[0_0_20px_rgba(168,85,247,0.4)]' : '',
                hasBet && !hasMyBet && 'border-purple-500/60 shadow-[0_0_12px_rgba(168,85,247,0.25)]',
                isLocked && 'opacity-60 cursor-not-allowed',
              )}
            >
              <RocketIcon color="violet" className="size-12 drop-shadow transition-transform group-hover:scale-105" />
              <TargetFlyingChips betType="violet" chips={flyingChips} />

              <div className="flex flex-col items-center">
                <span className="text-sm font-black uppercase tracking-wider text-purple-300">
                  Join Violet
                </span>
                <span className="text-xs font-bold text-purple-300/80">
                  4.5X
                </span>
              </div>

              {hasBet && (
                <span
                  className={cn(
                    'absolute -top-2.5 z-10 flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-mono font-bold shadow-md select-none',
                    hasMyBet
                      ? 'bg-amber-400 text-slate-950 ring-1 ring-amber-300'
                      : 'bg-slate-900/95 border border-white/20 text-white',
                  )}
                >
                  {formatMoney(stakeInfo.total)}
                </span>
              )}
            </button>
          );
        })()}

        {/* JOIN RED */}
        {(() => {
          const stakeInfo = targetStakes.red;
          const hasBet = stakeInfo != null && stakeInfo.total > 0;
          const hasMyBet = stakeInfo != null && stakeInfo.myBet > 0;

          return (
            <button
              type="button"
              disabled={isLocked}
              onClick={() => handleBetClick('red')}
              className={cn(
                'group relative flex flex-col items-center justify-center gap-1.5 rounded-2xl border p-4 transition-all select-none',
                'bg-rose-950/40 border-rose-500/30 hover:border-rose-500/70 hover:bg-rose-900/40 active:scale-[0.98]',
                hasMyBet ? 'ring-2 ring-rose-400 border-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.35)]' : '',
                hasBet && !hasMyBet && 'border-rose-500/60 shadow-[0_0_12px_rgba(244,63,94,0.25)]',
                isLocked && 'opacity-60 cursor-not-allowed',
              )}
            >
              <RocketIcon color="red" className="size-12 drop-shadow transition-transform group-hover:scale-105" />
              <TargetFlyingChips betType="red" chips={flyingChips} />

              <div className="flex flex-col items-center">
                <span className="text-sm font-black uppercase tracking-wider text-rose-400">
                  Join Red
                </span>
                <span className="text-xs font-bold text-rose-300/80">
                  1.96X
                </span>
              </div>

              {hasBet && (
                <span
                  className={cn(
                    'absolute -top-2.5 z-10 flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-mono font-bold shadow-md select-none',
                    hasMyBet
                      ? 'bg-amber-400 text-slate-950 ring-1 ring-amber-300'
                      : 'bg-slate-900/95 border border-white/20 text-white',
                  )}
                >
                  {formatMoney(stakeInfo.total)}
                </span>
              )}
            </button>
          );
        })()}
      </div>

      {/* Numbers Grid: 2 rows of 5 cards (1-5, 6-0) */}
      <div className="flex flex-col gap-2 rounded-2xl border border-(--g-border) bg-(--g-surface-2)/70 p-3">
        {/* Row 1: 1, 2, 3, 4, 5 */}
        <div className="grid grid-cols-5 gap-2">
          {NUMBER_ROW_TOP.map((num) => {
            const stakeInfo = targetStakes[num];
            const hasBet = stakeInfo != null && stakeInfo.total > 0;
            const hasMyBet = stakeInfo != null && stakeInfo.myBet > 0;

            return (
              <button
                key={num}
                type="button"
                disabled={isLocked}
                onClick={() => handleBetClick(num)}
                className={cn(
                  'group relative flex h-14 items-center justify-center rounded-xl border font-black transition-all select-none',
                  'border-(--g-border) bg-(--g-surface-3) hover:bg-(--g-surface) text-white',
                  hasMyBet && 'ring-2 ring-amber-400 border-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.4)]',
                  hasBet && !hasMyBet && 'border-white/30 shadow-[0_0_10px_rgba(255,255,255,0.06)]',
                  isLocked && 'opacity-60 cursor-not-allowed',
                )}
              >
                {hasBet && (
                  <span
                    className={cn(
                      'absolute -top-2 z-20 flex items-center rounded-full px-2 py-0.2 text-[10px] font-mono font-bold shadow-md select-none',
                      hasMyBet
                        ? 'bg-amber-400 text-slate-950 ring-1 ring-amber-300'
                        : 'bg-slate-900/95 border border-white/20 text-white',
                    )}
                  >
                    {formatMoney(stakeInfo.total)}
                  </span>
                )}

                {/* Lightning Bolt underneath the number (visible only when <= 7s remain) */}
                {isLightningActive && (
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="absolute size-12 text-emerald-500/60 drop-shadow-[0_0_8px_rgba(16,185,129,0.35)] transition-transform group-hover:scale-110 pointer-events-none select-none"
                    aria-hidden="true"
                  >
                    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                  </svg>
                )}

                {/* Number centered on top of the lightning bolt */}
                <span className="relative z-10 text-base font-black text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                  {num}
                </span>

                <TargetFlyingChips betType={num} chips={flyingChips} />
              </button>
            );
          })}
        </div>

        {/* Row 2: 6, 7, 8, 9, 0 */}
        <div className="grid grid-cols-5 gap-2">
          {NUMBER_ROW_BOTTOM.map((num) => {
            const stakeInfo = targetStakes[num];
            const hasBet = stakeInfo != null && stakeInfo.total > 0;
            const hasMyBet = stakeInfo != null && stakeInfo.myBet > 0;

            return (
              <button
                key={num}
                type="button"
                disabled={isLocked}
                onClick={() => handleBetClick(num)}
                className={cn(
                  'group relative flex h-14 items-center justify-center rounded-xl border font-black transition-all select-none',
                  'border-(--g-border) bg-(--g-surface-3) hover:bg-(--g-surface) text-white',
                  hasMyBet && 'ring-2 ring-amber-400 border-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.4)]',
                  hasBet && !hasMyBet && 'border-white/30 shadow-[0_0_10px_rgba(255,255,255,0.06)]',
                  isLocked && 'opacity-60 cursor-not-allowed',
                )}
              >
                {hasBet && (
                  <span
                    className={cn(
                      'absolute -top-2 z-20 flex items-center rounded-full px-2 py-0.2 text-[10px] font-mono font-bold shadow-md select-none',
                      hasMyBet
                        ? 'bg-amber-400 text-slate-950 ring-1 ring-amber-300'
                        : 'bg-slate-900/95 border border-white/20 text-white',
                    )}
                  >
                    {formatMoney(stakeInfo.total)}
                  </span>
                )}

                {/* Lightning Bolt underneath the number (visible only when <= 7s remain) */}
                {isLightningActive && (
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="absolute size-12 text-emerald-500/60 drop-shadow-[0_0_8px_rgba(16,185,129,0.35)] transition-transform group-hover:scale-110 pointer-events-none select-none"
                    aria-hidden="true"
                  >
                    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                  </svg>
                )}

                {/* Number centered on top of the lightning bolt */}
                <span className="relative z-10 text-base font-black text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                  {num}
                </span>

                <TargetFlyingChips betType={num} chips={flyingChips} />
              </button>
            );
          })}
        </div>

        {/* Under grid: 9X */}
        <div className="flex items-center justify-center pt-1 text-xs font-black text-(--g-muted)">
          <span>9X</span>
        </div>
      </div>

      {/* "Place your bets" banner with animated green progress bar (18s duration) */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between text-xs font-bold text-(--g-muted)">
          <span>Place your bets</span>
          <button
            type="button"
            disabled={status === 'revealing'}
            onClick={drawNow}
            className="text-[11px] font-bold text-purple-400 hover:text-purple-300 transition-colors"
          >
            Instant Draw ⚡
          </button>
        </div>
        <div className="h-1 w-full overflow-hidden rounded-full bg-(--g-surface-3)">
          <div
            className="h-full bg-emerald-500 transition-all duration-1000 ease-linear shadow-[0_0_8px_#10b981]"
            style={{ width: `${Math.max(0, Math.min(100, (timeLeft / 18) * 100))}%` }}
          />
        </div>
      </div>

      {/* Probability / Continuous / Record Card matching the exact screenshot */}
      <div className="flex flex-col gap-3 rounded-2xl border border-(--g-border) bg-(--g-surface-2)/70 p-3.5">
        {/* Content based on Active Tab */}
        {activeTab === 'probability' && (
          <div className="flex flex-col gap-3">
            {/* Centered Heading */}
            <span className="text-center text-xs font-semibold text-(--g-muted)">
              Last 1000 times
            </span>

            {/* 3 Horizontal G, R, V Bars side-by-side in 1 Row */}
            <div className="grid grid-cols-3 gap-3 sm:gap-6 items-center">
              {/* Green (G) */}
              <div className="flex items-center gap-2">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-black text-slate-950">
                  G
                </span>
                <div className="relative h-2 flex-1 rounded-full bg-[#272b2d] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.5)] transition-all duration-500"
                    style={{
                      width: `${Math.max(10, Math.min(100, (probStats.greenCount / maxBarCount) * 100))}%`,
                    }}
                  />
                </div>
                <span className="font-mono text-xs font-bold text-white tabular-nums">
                  {probStats.greenCount}
                </span>
              </div>

              {/* Red (R) */}
              <div className="flex items-center gap-2">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-rose-500 text-[10px] font-black text-white">
                  R
                </span>
                <div className="relative h-2 flex-1 rounded-full bg-[#272b2d] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)] transition-all duration-500"
                    style={{
                      width: `${Math.max(10, Math.min(100, (probStats.redCount / maxBarCount) * 100))}%`,
                    }}
                  />
                </div>
                <span className="font-mono text-xs font-bold text-white tabular-nums">
                  {probStats.redCount}
                </span>
              </div>

              {/* Violet (V) */}
              <div className="flex items-center gap-2">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-purple-500 text-[10px] font-black text-white">
                  V
                </span>
                <div className="relative h-2 flex-1 rounded-full bg-[#272b2d] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.5)] transition-all duration-500"
                    style={{
                      width: `${Math.max(10, Math.min(100, (probStats.violetCount / maxBarCount) * 100))}%`,
                    }}
                  />
                </div>
                <span className="font-mono text-xs font-bold text-white tabular-nums">
                  {probStats.violetCount}
                </span>
              </div>
            </div>

            {/* 10-Number Frequency Connected Table */}
            <div className="overflow-hidden rounded-lg border border-white/10 bg-[#1e2223]">
              {/* Row 1: Digits Balls */}
              <div className="grid grid-cols-10 divide-x divide-white/10 border-b border-white/10 py-2">
                {NUMBERS_ORDER.map((num) => {
                  const isNumZero = num === 0;
                  const isNumFive = num === 5;
                  const isNumRed = [2, 4, 6, 8].includes(num);

                  let ballBg = 'bg-emerald-500 text-slate-950';
                  if (isNumZero) {
                    ballBg = 'bg-[linear-gradient(90deg,#ef4444_50%,#8b5cf6_50%)] text-white';
                  } else if (isNumFive) {
                    ballBg = 'bg-[linear-gradient(90deg,#10b981_50%,#8b5cf6_50%)] text-white';
                  } else if (isNumRed) {
                    ballBg = 'bg-rose-500 text-white';
                  }

                  return (
                    <div key={num} className="flex items-center justify-center py-0.5">
                      <span
                        className={cn(
                          'flex size-5.5 items-center justify-center rounded-full text-xs font-black shadow-sm ring-1 ring-white/20 select-none',
                          ballBg,
                        )}
                      >
                        {num}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Row 2: Frequency Counts */}
              <div className="grid grid-cols-10 divide-x divide-white/10 py-2">
                {NUMBERS_ORDER.map((num) => (
                  <div key={num} className="flex items-center justify-center text-xs font-bold text-white tabular-nums">
                    {probStats.numCounts[num] ?? 0}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Continuous */}
        {activeTab === 'continuous' && (
          <div className="flex flex-col gap-2 py-1">
            <div className="flex items-center justify-between text-[11px] font-bold text-(--g-muted)">
              <span>← Old</span>
              <span>New →</span>
            </div>
            <div
              ref={continuousScrollRef}
              className="flex items-start gap-1.5 overflow-x-auto py-2 scrollbar-thin scrollbar-track-white/5 scrollbar-thumb-white/20 min-h-[90px]"
            >
              {continuousColumns.map((col) => (
                <div key={col.id} className="flex flex-col items-center gap-1.5 shrink-0">
                  {col.items.map((item) => {
                    const isItemZero = item.number === 0;
                    const isItemFive = item.number === 5;
                    const isItemRed = item.colors.includes('red') && !isItemZero;

                    let bg = 'bg-emerald-500 text-slate-950';
                    if (isItemZero) bg = 'bg-[linear-gradient(135deg,#8b5cf6_50%,#ef4444_50%)] text-white';
                    else if (isItemFive) bg = 'bg-[linear-gradient(135deg,#8b5cf6_50%,#10b981_50%)] text-white';
                    else if (isItemRed) bg = 'bg-rose-500 text-white';

                    return (
                      <div
                        key={item.id}
                        title={`#${item.periodSeq ?? item.periodId}: ${item.number} (${item.colors.join('+')})`}
                        className={cn(
                          'flex size-5.5 items-center justify-center rounded-full text-[11px] font-black shadow-sm ring-1 ring-white/20 select-none transition-transform hover:scale-110',
                          bg,
                        )}
                      >
                        {item.number}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Record */}
        {activeTab === 'record' && (
          <div
            ref={recordScrollRef}
            className="flex flex-col gap-2 overflow-x-auto py-1 scrollbar-thin scrollbar-track-white/5 scrollbar-thumb-white/20"
          >
            <div className="flex min-w-[580px] flex-col gap-2">
              {/* Faded row of older balls matching Hash.game */}
              {fadedRecordItems.length > 0 && (
                <div className="grid grid-cols-[repeat(21,minmax(24px,1fr))] gap-x-1.5 opacity-25 select-none pointer-events-none">
                  {fadedRecordItems.map((item) => {
                    const isItemZero = item.number === 0;
                    const isItemFive = item.number === 5;
                    const isItemRed = item.colors.includes('red') && !isItemZero;

                    let bg = 'bg-emerald-500 text-slate-950';
                    if (isItemZero) bg = 'bg-[linear-gradient(135deg,#8b5cf6_50%,#ef4444_50%)] text-white';
                    else if (isItemFive) bg = 'bg-[linear-gradient(135deg,#8b5cf6_50%,#10b981_50%)] text-white';
                    else if (isItemRed) bg = 'bg-rose-500 text-white';

                    return (
                      <div key={`faded-${item.id}`} className="flex flex-col items-center">
                        <div
                          className={cn(
                            'flex size-5.5 items-center justify-center rounded-full text-[10px] font-black shadow-sm ring-1 ring-white/10',
                            bg,
                          )}
                        >
                          {item.number}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Main Contiguous Grid: 21 columns */}
              <div className="grid grid-cols-[repeat(21,minmax(24px,1fr))] gap-x-1.5 gap-y-2.5">
                {mainRecordItems.map((item) => {
                  const isItemZero = item.number === 0;
                  const isItemFive = item.number === 5;
                  const isItemRed = item.colors.includes('red') && !isItemZero;

                  let bg = 'bg-emerald-500 text-slate-950';
                  if (isItemZero) bg = 'bg-[linear-gradient(135deg,#8b5cf6_50%,#ef4444_50%)] text-white';
                  else if (isItemFive) bg = 'bg-[linear-gradient(135deg,#8b5cf6_50%,#10b981_50%)] text-white';
                  else if (isItemRed) bg = 'bg-rose-500 text-white';

                  return (
                    <div key={item.id} className="flex flex-col items-center gap-1">
                      <span className="font-mono text-[10px] font-semibold text-slate-400 tabular-nums">
                        {item.periodSeq}
                      </span>
                      <div
                        className={cn(
                          'flex size-5.5 items-center justify-center rounded-full text-[11px] font-black shadow-sm ring-1 ring-white/20 select-none',
                          bg,
                        )}
                      >
                        {item.number}
                      </div>
                    </div>
                  );
                })}

                {/* Active Round Cell with Question Mark (?) Ball */}
                <div className="flex flex-col items-center gap-1">
                  <span className="font-mono text-[10px] font-bold text-emerald-400 tabular-nums">
                    {periodSeq}
                  </span>
                  <div
                    title={`Current Period #${periodSeq}`}
                    className={cn(
                      'flex size-5.5 items-center justify-center rounded-full text-xs font-black text-white shadow-inner select-none transition-all',
                      status === 'revealing'
                        ? 'bg-amber-500/80 ring-2 ring-amber-400 text-slate-950 animate-pulse scale-105'
                        : 'bg-[#475569]/80 border border-white/20',
                    )}
                  >
                    {status === 'revealing' ? revealingNumber : '?'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Tab Bar (Continuous | Record | Probability) */}
        <div className="flex items-center justify-around border-t border-(--g-border) pt-2.5">
          {(['continuous', 'record', 'probability'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={cn(
                'relative pb-1.5 text-xs font-black capitalize transition-colors',
                activeTab === tab ? 'text-white' : 'text-(--g-muted) hover:text-white',
              )}
            >
              {tab}
              {activeTab === tab && (
                <span className="absolute bottom-[-10px] left-0 right-0 h-0.5 bg-emerald-400 shadow-[0_0_8px_#10b981]" />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
