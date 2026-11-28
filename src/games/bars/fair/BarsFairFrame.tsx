import { memo } from 'react';
import { cn, type FairFrameProps } from '../../core';
import type { BarsFairResult } from './index';
import { DIFFICULTY_CONFIG } from '../utils/bars';
import '../skin.css';

export const BarsFairFrame = memo(function BarsFairFrame({
  snapshot,
}: FairFrameProps<BarsFairResult>) {
  const { difficulty, selectedIndices, allMultipliers } = snapshot.result;
  const cfg = DIFFICULTY_CONFIG[difficulty] ?? DIFFICULTY_CONFIG.medium;

  return (
    <div className="flex w-full max-w-[560px] flex-col items-center gap-2 p-0 text-white">
      {/* ==============================================================
          5x6 REVEALED BOARD (30 Gold Bars Grid)
          Matching exact green, red, and dark game styling
          ============================================================== */}
      <div className="w-full rounded-(--g-radius-lg) border border-(--g-border) bg-(--g-surface-2)/70 p-2.5 sm:p-3 shadow-md">
        <div className="mb-2 flex items-center justify-between text-xs text-white/60">
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-[#5be788] shadow-[0_0_6px_#5be788]" />
            <span className="font-semibold text-white/90">
              Revealed Board (30 Bars)
            </span>
            <span className="font-bold uppercase tracking-wider">
              {cfg.name}
            </span>
          </div>
          <span className="rounded-md border border-(--g-border) bg-white/5 px-2 py-0.5 font-mono text-[10px] sm:text-[11px] font-semibold text-white/80">
            {selectedIndices.length} / 5 Bars Picked
          </span>
        </div>

        <div className="grid grid-cols-5 gap-1 sm:gap-1.5">
          {allMultipliers.map((multiplier, idx) => {
            const isPicked = selectedIndices.includes(idx);
            const isWinningPick = isPicked && multiplier > 0;
            const isLosingPick = isPicked && multiplier === 0;

            return (
              <div
                key={idx}
                className={cn(
                  'relative flex flex-col items-center justify-center rounded-lg p-1 sm:p-1.5 text-center transition-all duration-200 select-none',
                  // Winning Pick: Emerald Green Face & Border with Glow
                  isWinningPick &&
                  'border-2 border-[#5be788] bg-gradient-to-b from-[#15271e] to-[#0c1812] shadow-[0_0_14px_rgba(0,231,1,0.3)] ring-1 ring-[#5be788]/30',
                  // Losing Pick: Rose Red Face & Border
                  isLosingPick &&
                  'border-2 border-[#f43f5e] bg-gradient-to-b from-[#241719] to-[#190e10] shadow-[0_0_10px_rgba(244,63,94,0.25)]',
                  // Other Bars: Dark Slate Face matching main game unselected tiles
                  !isPicked &&
                  'border border-white/5 bg-[#141b24]/90 opacity-65 hover:opacity-85 hover:border-white/15',
                )}
                style={{ minHeight: '44px' }}
              >
                {/* Tile Header Label */}
                <span
                  className={cn(
                    'text-[8px] sm:text-[9px] font-black uppercase tracking-wider',
                    isWinningPick && 'text-[#5be788]',
                    isLosingPick && 'text-[#f43f5e]',
                    !isPicked && 'text-white/35',
                  )}
                >
                  {isPicked ? 'YOUR PICK' : `#${idx + 1}`}
                </span>

                {/* Tile Multiplier */}
                <span
                  className={cn(
                    'font-mono text-xs sm:text-sm font-black tracking-tight',
                    isWinningPick && 'text-[#5be788] drop-shadow-sm',
                    isLosingPick && 'text-[#f43f5e] font-bold',
                    !isPicked &&
                    (multiplier >= 10
                      ? 'text-amber-400 font-bold'
                      : multiplier >= 2.0
                        ? 'text-emerald-400 font-semibold'
                        : multiplier > 0
                          ? 'text-white/70'
                          : 'text-white/25'),
                  )}
                >
                  {multiplier.toFixed(2)}x
                </span>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-2.5 flex flex-wrap items-center justify-center gap-3 sm:gap-4 border-t border-(--g-border) pt-2 text-[11px] text-white/50">
          <div className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm border-2 border-[#5be788] bg-[#15271e]" />
            <span className="text-white/70 font-medium">Winning Pick</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm border-2 border-[#f43f5e] bg-[#241719]" />
            <span className="text-white/70 font-medium">Zero Pick (0.00x)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm border border-white/10 bg-[#141b24]" />
            <span className="text-white/70 font-medium">Other Bars</span>
          </div>
        </div>
      </div>
    </div>
  );
});

export default BarsFairFrame;
