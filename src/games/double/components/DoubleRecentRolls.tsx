import { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../core';
import { useDoubleStore } from '../store/doubleStore';
import type { DoubleColor, DoubleRecentSpin } from '../types';

const DISPLAY_COUNT = 50;

const CHIP_BG: Record<DoubleColor, string> = {
  red: 'bg-(--g-danger) text-(--g-fg) shadow-[0_2px_8px_color-mix(in_oklab,var(--g-danger)_40%,transparent)] border border-white/15',
  black: 'bg-[color-mix(in_oklab,var(--g-surface-3)_70%,black)] text-(--g-fg) shadow-[0_2px_8px_rgba(0,0,0,0.5)] border border-(--g-border)',
  green: 'bg-(--g-success) text-(--g-success-fg) font-black shadow-[0_2px_10px_color-mix(in_oklab,var(--g-success)_45%,transparent)] border border-white/20',
};

export function DoubleRecentRolls() {
  const recentGlobalSpins = useDoubleStore((s) => s.recentGlobalSpins);

  const stats = useMemo(() => {
    const list = recentGlobalSpins.slice(0, 100);
    const total = list.length || 1;
    let redCount = 0;
    let greenCount = 0;
    let blackCount = 0;

    for (const spin of list) {
      if (spin.winningColor === 'red') redCount++;
      else if (spin.winningColor === 'green') greenCount++;
      else if (spin.winningColor === 'black') blackCount++;
    }

    return {
      red: Math.round((redCount / total) * 100),
      green: Math.round((greenCount / total) * 100),
      black: Math.round((blackCount / total) * 100),
      redCount,
      greenCount,
      blackCount,
      total: list.length,
    };
  }, [recentGlobalSpins]);

  // Display last 50 rolls in a scrollable strip
  const displaySpins = recentGlobalSpins.slice(0, DISPLAY_COUNT);

  return (
    <div className="relative mb-3 flex w-full max-w-[760px] items-center gap-2 rounded-xl border border-(--g-border)/60 bg-(--g-input) px-3 py-2 shadow-inner">

      {/* Left: Label + scrollable chips */}
      <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto py-0.5 no-scrollbar">
        <span className="shrink-0 text-[10px] font-bold tracking-wider text-(--g-muted) uppercase select-none">
          Previous Rolls
        </span>

        <div className="flex items-center gap-1.5">
          <AnimatePresence initial={false}>
            {displaySpins.map((spin: DoubleRecentSpin, idx: number) => {
              const isFirst = idx === 0;
              return (
                <motion.div
                  key={spin.id || `${spin.winningNumber}-${spin.timestamp}`}
                  initial={isFirst ? { scale: 0.5, opacity: 0, x: -12 } : false}
                  animate={{ scale: 1, opacity: 1, x: 0 }}
                  transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                  className={cn(
                    'relative flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums select-none transition-transform hover:scale-110 frame-sm:size-7.5',
                    CHIP_BG[spin.winningColor],
                  )}
                  title={`${spin.winningColor.toUpperCase()} ${spin.winningNumber}`}
                >
                  {spin.winningColor === 'green' ? (
                    <span className="flex items-center justify-center text-[10px] leading-none">
                      ◆
                    </span>
                  ) : (
                    spin.winningNumber
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      {/* Right: Stats distribution */}
      <div className="flex shrink-0 items-center gap-2 self-end border-t border-(--g-border)/30 pt-1.5 frame-sm:self-center frame-sm:border-t-0 frame-sm:pt-0">
        <span className="text-[10px] font-semibold text-(--g-muted) uppercase select-none">
          Last {DISPLAY_COUNT}
        </span>
        <div className="flex items-center gap-1 rounded-lg border border-(--g-border)/50 bg-(--g-surface) px-2 py-1 text-[11px] font-bold tabular-nums">
          <span className="flex items-center gap-1 text-(--g-danger)">
            <span className="size-2 rounded-full bg-(--g-danger)" />
            {stats.red}%
          </span>
          <span className="text-(--g-muted)/40">|</span>
          <span className="flex items-center gap-1 text-(--g-success)">
            <span className="size-2 rounded-full bg-(--g-success)" />
            {stats.green}%
          </span>
          <span className="text-(--g-muted)/40">|</span>
          <span className="flex items-center gap-1 text-(--g-fg)/80">
            <span className="size-2 rounded-full bg-(--g-surface-3)" />
            {stats.black}%
          </span>
        </div>
      </div>
    </div>
  );
}
