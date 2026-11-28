import { memo } from 'react';
import { cn } from '../../core';
import '../skin.css';

interface BarTileProps {
  index: number;
  isSelected: boolean;
  isRevealed: boolean;
  multiplier?: number;
  isRolling: boolean;
  disabled?: boolean;
  onClick: () => void;
}

export const BarTile = memo(function BarTile({
  index,
  isSelected,
  isRevealed,
  multiplier,
  isRolling,
  disabled = false,
  onClick,
}: BarTileProps) {
  const isWinning = Boolean(isSelected && multiplier && multiplier > 0);

  // Multiplier tone color
  const multColor =
    isSelected
      ? isWinning
        ? 'text-emerald-300 font-black'
        : 'text-(--g-danger) font-black'
      : !multiplier || multiplier === 0
        ? 'text-white/35'
        : multiplier >= 10
          ? 'text-yellow-300'
          : multiplier >= 2.0
            ? 'text-emerald-400'
            : 'text-emerald-300';

  return (
    <div
      onClick={!disabled && !isRolling ? onClick : undefined}
      className={`g-bar-tile-box relative w-full select-none ${disabled || isRolling ? 'cursor-default' : 'cursor-pointer'
        } group`}
    >
      {/* 3D Flip Card Container */}
      <div
        style={{
          transformStyle: 'preserve-3d',
          transform: isRevealed ? 'rotateX(180deg)' : 'rotateX(0deg)',
          transition: `transform 0.45s cubic-bezier(0.2, 0.8, 0.2, 1) ${isSelected ? '0ms' : `${(index % 6) * 30}ms`
            }`,
        }}
        className="relative w-full h-full rounded-lg"
      >
        {/* ==============================================================
            FRONT FACE: 3D Push-Button Ingot Slab
            ============================================================== */}
        <div
          style={{
            backfaceVisibility: 'hidden',
          }}
          className={cn(
            'g-bar-button absolute inset-0 flex items-center justify-center',
            isSelected ? 'g-bar-button-selected' : 'g-bar-button-unselected',
          )}
        >
          {isSelected ? (
            <div className="flex items-center justify-center animate-in zoom-in-75 duration-150">
              <svg
                className="w-4 h-4 frame-sm:w-5 frame-sm:h-5 text-[#062810] stroke-[3.4] drop-shadow-sm"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-1 opacity-20 group-hover:opacity-45 transition-opacity">
              <div className="w-5 frame-sm:w-7 h-[2px] rounded-full bg-white/70" />
              <div className="w-2.5 frame-sm:w-3.5 h-[2px] rounded-full bg-white/50" />
            </div>
          )}
        </div>

        {/* ==============================================================
            BACK FACE: Revealed Multiplier Face (Rotated 180deg)
            ============================================================== */}
        <div
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateX(180deg)',
          }}
          className={cn(
            'absolute inset-0 flex flex-col items-center justify-center rounded-lg overflow-hidden px-0.5 transition-all duration-300',
            isSelected
              ? isWinning
                ? 'g-bar-revealed-win'
                : 'g-bar-revealed-loss'
              : 'g-bar-revealed-unselected',
          )}
        >
          {isSelected && (
            <span
              className={cn(
                'text-[6px] frame-sm:text-[7.5px] uppercase font-black tracking-widest leading-none mb-1 select-none px-1.5 py-0.5 rounded-full border',
                isWinning
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                  : 'bg-(--g-danger)/20 text-(--g-danger)/80 border-(--g-danger)/50',
              )}
            >
              YOUR PICK
            </span>
          )}
          <span
            className={cn(
              'font-mono leading-tight tracking-tight drop-shadow-sm',
              isSelected ? 'font-black text-xs frame-sm:text-sm' : 'text-xs frame-sm:text-sm',
              multColor,
            )}
          >
            {multiplier !== undefined ? `${multiplier.toFixed(2)}x` : '—'}
          </span>

          {/* Golden Sparkle for Big Wins */}
          {isSelected && typeof multiplier === 'number' && multiplier >= 10 ? (
            <div className="pointer-events-none absolute -top-1 -right-1 text-yellow-300 text-xs animate-bounce select-none">
              ✦
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
});
