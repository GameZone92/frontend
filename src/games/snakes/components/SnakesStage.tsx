import { memo, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSnakesStore } from '../store/snakesStore';
import { Die3D, type DieValue } from '../../core/depth/Die3D';
import { formatMoney, formatMultiplier } from '../../core';
import { StageStatus } from '../../core/frame/StageStatus';
import { StageResultToast } from '../../core/frame/StageResultToast';
import { getDiceWays } from '../utils/snakes';

export function SnakesStatus() {
  const status = useSnakesStore((s) => s.status);
  const currentRollNumber = useSnakesStore((s) => s.currentRollNumber);
  const lastResult = useSnakesStore((s) => s.lastResult);

  if (status === 'rolling' || status === 'stepping') {
    return (
      <StageStatus tone="info" live>
        Rolling Dice...
      </StageStatus>
    );
  }
  if (status === 'playing') {
    return (
      <StageStatus tone="info">
        Roll {currentRollNumber}/5 Active
      </StageStatus>
    );
  }
  if (status === 'settled' && lastResult) {
    return lastResult.outcome === 'win' ? (
      <StageStatus tone="win">Win ${formatMoney(lastResult.payout)}</StageStatus>
    ) : (
      <StageStatus tone="loss">Bitten by Snake</StageStatus>
    );
  }
  return <StageStatus>Ready to Roll</StageStatus>;
}

// 4x4 Circuit Grid Map for 12 tiles in clockwise order
// [col, row] 1-indexed
const TILE_GRID_POSITIONS: Record<number, { col: number; row: number }> = {
  0: { col: 1, row: 1 }, // Start: Top-Left
  1: { col: 2, row: 1 }, // Top
  2: { col: 3, row: 1 }, // Top
  3: { col: 4, row: 1 }, // Top-Right
  4: { col: 4, row: 2 }, // Right
  5: { col: 4, row: 3 }, // Right
  6: { col: 4, row: 4 }, // Bottom-Right
  7: { col: 3, row: 4 }, // Bottom
  8: { col: 2, row: 4 }, // Bottom
  9: { col: 1, row: 4 }, // Bottom-Left
  10: { col: 1, row: 3 }, // Left
  11: { col: 1, row: 2 }, // Left
};

/**
 * Stake-style Snake Head SVG Icon
 */
export function SnakeHeadIcon({
  color = 'var(--g-danger)',
  tongueColor = 'color-mix(in oklab, var(--g-danger) 85%, black)',
  className = 'size-8',
}: {
  color?: string;
  tongueColor?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Forked tongue (emerges naturally from under snout) */}
      <g transform="translate(16, 22.2) scale(0.72) translate(-19.0696, -31.8663)">
        <path
          d="M21.2114 34.8813V31.8663C20.5112 31.9652 19.7945 32.0146 19.0696 32.0146C18.3447 32.0146 17.628 31.9652 16.9278 31.8663V34.8813C16.9278 37.987 16.1782 40.7466 15.1073 42.2212C14.8437 42.5836 14.8354 43.0696 15.1238 43.4239C15.5109 43.9017 16.2523 43.9264 16.6313 43.4403C17.4221 42.4518 18.1223 40.8867 19.0696 38.7448C20.017 40.8867 20.7172 42.4601 21.508 43.4403C21.8952 43.9181 22.6283 43.9017 23.0155 43.4239C23.2956 43.0696 23.2956 42.5919 23.032 42.2212C21.9611 40.7384 21.2114 37.9787 21.2114 34.8813Z"
          fill={tongueColor}
        />
      </g>
      {/* Snake head snout */}
      <path
        d="M 6 9 C 6 5, 26 5, 26 9 C 26 15, 20 22, 16 23 C 12 22, 6 15, 6 9 Z"
        fill={color}
      />
      {/* Nostrils */}
      <ellipse cx="12" cy="11" rx="1.5" ry="2.2" fill="#0f172a" />
      <ellipse cx="20" cy="11" rx="1.5" ry="2.2" fill="#0f172a" />
    </svg>
  );
}

export const SnakesStage = memo(function SnakesStage() {
  const board = useSnakesStore((s) => s.board);
  const tokenPosition = useSnakesStore((s) => s.tokenPosition);
  const highlightIndex = useSnakesStore((s) => s.highlightIndex);
  const status = useSnakesStore((s) => s.status);
  const dice = useSnakesStore((s) => s.dice);
  const accumulatedMultiplier = useSnakesStore((s) => s.accumulatedMultiplier);
  const currentRollNumber = useSnakesStore((s) => s.currentRollNumber);
  const maxRolls = useSnakesStore((s) => s.maxRolls);
  const bet = useSnakesStore((s) => s.bet);
  const lastResult = useSnakesStore((s) => s.lastResult);

  // Selected tile index for the info popover (Image 2 & 3)
  const [selectedTileIndex, setSelectedTileIndex] = useState<number | null>(null);

  // Direct positioning references
  const containerRef = useRef<HTMLDivElement>(null);
  const tileRefs = useRef<Record<number, HTMLButtonElement | null>>({});
  const [popoverPos, setPopoverPos] = useState<{ top: number; left: number; width: number } | null>(null);

  const isRolling = status === 'rolling';
  const isStepping = status === 'stepping';
  const isSettled = status === 'settled';

  // Close popover when rolling starts or board changes
  useEffect(() => {
    if (isRolling || isStepping) {
      setSelectedTileIndex(null);
    }
  }, [isRolling, isStepping, board]);

  // Close popover when clicking outside
  useEffect(() => {
    if (selectedTileIndex === null) return;
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (containerRef.current && !containerRef.current.contains(target)) {
        setSelectedTileIndex(null);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [selectedTileIndex]);

  // Compute position directly under the clicked tile
  useEffect(() => {
    if (selectedTileIndex === null) {
      setPopoverPos(null);
      return;
    }

    const updatePos = () => {
      const tileEl = tileRefs.current[selectedTileIndex];
      const containerEl = containerRef.current;
      if (!tileEl || !containerEl) return;

      const tileRect = tileEl.getBoundingClientRect();
      const containerRect = containerEl.getBoundingClientRect();
      const popoverWidth = Math.min(320, containerRect.width - 16);

      const gridPos = TILE_GRID_POSITIONS[selectedTileIndex];
      const isBottomRow = gridPos && gridPos.row >= 3;

      const top = isBottomRow
        ? Math.max(8, tileRect.top - containerRect.top - 82)
        : tileRect.bottom - containerRect.top + 6;

      const tileCenterX = tileRect.left - containerRect.left + tileRect.width / 2;
      let left = tileCenterX - popoverWidth / 2;
      left = Math.max(8, Math.min(containerRect.width - popoverWidth - 8, left));

      setPopoverPos({ top, left, width: popoverWidth });
    };

    updatePos();
    const rafId = requestAnimationFrame(updatePos);
    window.addEventListener('resize', updatePos);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updatePos);
    };
  }, [selectedTileIndex]);

  const selectedTile = selectedTileIndex !== null ? board[selectedTileIndex] : null;

  // Calculate profit on win for selected tile
  const calculatedProfit =
    selectedTile && selectedTile.type === 'multiplier'
      ? Math.max(0, Math.round((bet * selectedTile.multiplier - bet) * 100) / 100)
      : 0;

  // Calculate chance out of 36
  const chanceWays = selectedTile ? getDiceWays(selectedTile.diceSum) : 0;

  return (
    <div className="relative flex size-full frame-md:min-h-[620px] min-h-[350px] w-full flex-col items-center justify-center p-2 frame-sm:p-4 select-none">
      {/* Result Toast Notification */}
      <StageResultToast
        show={isSettled && !!lastResult}
        resultKey={`${lastResult?.outcome}-${lastResult?.multiplier}-${lastResult?.payout}`}
        tone={lastResult?.outcome === 'win' ? 'win' : 'loss'}
        label={
          lastResult?.outcome === 'win'
            ? lastResult.reason === 'max_rolls'
              ? '5/5 Rolls Survived!'
              : 'Cashed Out'
            : 'Bitten by Snake'
        }
        value={
          lastResult?.outcome === 'win'
            ? `+$${formatMoney(lastResult.payout)}`
            : '$0.00'
        }
        detail={
          lastResult?.outcome === 'win'
            ? formatMultiplier(lastResult.multiplier)
            : '0.00x'
        }
      />

      {/* Main Track & Center Arena Container */}
      <div ref={containerRef} className="relative aspect-square w-full max-w-[500px] p-2 frame-sm:p-3">
        {/* 4x4 Grid layout matching Image 1 */}
        <div className="grid size-full grid-cols-4 grid-rows-4 gap-2 frame-sm:gap-3">
          {board.map((tile) => {
            const gridPos = TILE_GRID_POSITIONS[tile.index]!;
            const isTokenHere = tokenPosition === tile.index;
            const isHighlighted = highlightIndex === tile.index && isStepping;
            const isSelected = selectedTileIndex === tile.index;
            const isSnake = tile.type === 'snake';
            const isStart = tile.type === 'start';

            return (
              <button
                key={tile.index}
                ref={(el) => {
                  tileRefs.current[tile.index] = el;
                }}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedTileIndex((prev) => (prev === tile.index ? null : tile.index));
                }}
                style={{
                  gridColumn: gridPos.col,
                  gridRow: gridPos.row,
                }}
                className={`relative flex flex-col items-center justify-center rounded-2xl transition-all duration-200 cursor-pointer shadow-md ${
                  isSelected
                    ? isSnake
                      ? 'bg-[color-mix(in_oklab,var(--g-danger)_30%,black)] border-2 border-(--g-danger) text-(--g-danger) ring-2 ring-(--g-danger)/50 shadow-[0_0_25px_color-mix(in_oklab,var(--g-danger)_70%,transparent)] z-[60]'
                      : 'bg-(--g-success) text-slate-950 shadow-[0_0_25px_rgba(52,211,153,0.6)] z-[60]'
                    : isTokenHere
                      ? isSnake
                        ? 'bg-(--g-danger)/25 ring-2 ring-(--g-danger) shadow-[0_0_20px_color-mix(in_oklab,var(--g-danger)_70%,transparent)] z-20'
                        : 'bg-(--g-surface-3) ring-2 ring-(--g-success) shadow-[0_0_20px_rgba(16,185,129,0.4)] z-20'
                      : isHighlighted
                        ? 'bg-(--g-surface-3) ring-2 ring-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.5)] z-20'
                        : isSnake
                          ? 'bg-(--g-danger)/10 border border-(--g-danger)/30 hover:bg-(--g-danger)/20 text-white shadow-[0_0_10px_color-mix(in_oklab,var(--g-danger)_15%,transparent)]'
                          : 'bg-(--g-surface-2) hover:bg-(--g-surface-3) text-white border border-white/10'
                }`}
              >
                {/* Pointer notch when selected */}
                {isSelected && (
                  <div
                    className={`absolute left-1/2 -translate-x-1/2 size-3 rotate-45 ${
                      gridPos.row >= 3 ? '-top-1.5' : '-bottom-1.5'
                    } ${isSnake ? 'bg-(--g-danger)' : 'bg-(--g-success)'}`}
                  />
                )}

                {/* Content: START (▶), Snake Head, or Multiplier */}
                {isStart ? (
                  <div className="flex items-center justify-center">
                    <svg
                      viewBox="0 0 24 24"
                      className={`size-6 frame-sm:size-7 transition-colors ${
                        isSelected ? 'fill-slate-950' : 'fill-(--g-success)'
                      }`}
                    >
                      <polygon points="6,4 20,12 6,20" />
                    </svg>
                  </div>
                ) : isSnake ? (
                  <div className="flex items-center justify-center">
                    <SnakeHeadIcon
                      color="var(--g-danger)"
                      tongueColor="color-mix(in oklab, var(--g-danger) 85%, black)"
                      className="size-7 frame-sm:size-12 transition-colors drop-shadow-[0_2px_8px_color-mix(in_oklab,var(--g-danger)_50%,transparent)]"
                    />
                  </div>
                ) : (
                  <span
                    className={`font-sans text-sm frame-sm:text-base font-bold tracking-tight ${
                      isSelected ? 'text-slate-950 font-black' : 'text-white'
                    }`}
                  >
                    {tile.multiplier.toFixed(2)}x
                  </span>
                )}
              </button>
            );
          })}

          {/* =========================================================
              CENTER ARENA (Cols 2-3, Rows 2-3)
              Matches Image 1, 2, 3: Two 3D dice on top, 1.00x below
              ========================================================= */}
          <div
            style={{
              gridColumn: '2 / span 2',
              gridRow: '2 / span 2',
            }}
            className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-2.5 frame-sm:p-3 shadow-xl"
          >
            {/* Top Half: 2 Dice Side by Side */}
            <div className="flex flex-1 items-center justify-center gap-2 frame-sm:gap-3 py-1">
              <Die3D
                mode="cube"
                size={48}
                value={dice[0] as DieValue}
                animate={
                  isRolling
                    ? {
                        rotateX: [0, 360, 720, 1080],
                        rotateY: [0, 270, 540, 900],
                        scale: [1, 1.1, 0.95, 1],
                      }
                    : undefined
                }
                transition={
                  isRolling
                    ? { duration: 0.6, ease: 'linear', repeat: Infinity }
                    : { duration: 0.5, ease: 'easeOut' }
                }
                className="drop-shadow-lg"
              />

              <Die3D
                mode="cube"
                size={48}
                value={dice[1] as DieValue}
                animate={
                  isRolling
                    ? {
                        rotateX: [0, -360, -720, -1080],
                        rotateY: [0, -270, -540, -900],
                        scale: [1, 1.1, 0.95, 1],
                      }
                    : undefined
                }
                transition={
                  isRolling
                    ? { duration: 0.6, ease: 'linear', repeat: Infinity }
                    : { duration: 0.5, ease: 'easeOut' }
                }
                className="drop-shadow-lg"
              />
            </div>

            {/* Bottom Half: Accumulated Multiplier Container */}
            <div className="flex h-11 frame-sm:h-12 w-full items-center justify-center rounded-xl bg-(--g-surface-2) border border-white/10">
              <span className="font-sans text-lg frame-sm:text-xl font-black tracking-tight text-white">
                {(accumulatedMultiplier || 1.0).toFixed(2)}x
              </span>
            </div>
          </div>
        </div>

        {/* 5 Roll Progress Dots (Below the 4x4 board, matching Image 1) */}
        <div className="mt-3.5 flex items-center justify-center gap-2.5">
          {Array.from({ length: maxRolls }).map((_, i) => (
            <span
              key={i}
              className={`size-2.5 rounded-full transition-all duration-300 ${
                i < currentRollNumber
                  ? 'bg-(--g-success) shadow-[0_0_8px_rgba(34,211,238,0.8)] scale-110'
                  : 'bg-(--g-surface-2)'
              }`}
            />
          ))}
        </div>

        {/* =========================================================
            TOOLTIP / POPOVER CARD (Matching Stake style)
            Anchored directly under the clicked card!
            ========================================================= */}
        <AnimatePresence>
          {selectedTile && popoverPos && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.95 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
              style={{
                position: 'absolute',
                top: popoverPos.top,
                left: popoverPos.left,
                width: popoverPos.width,
              }}
              className="z-50 rounded-2xl border border-white/10 bg-(--g-surface) p-3 shadow-[0_16px_40px_rgba(0,0,0,0.7)] backdrop-blur-md"
            >
              <div className="grid grid-cols-2 gap-3">
                {/* Left: Profit on Win OR Snake Hazard */}
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-(--g-muted)">
                    <span>{selectedTile.type === 'snake' ? 'Tile Hazard' : 'Profit on Win'}</span>
                    <span className={`font-mono ${selectedTile.type === 'snake' ? 'text-(--g-danger) font-bold' : 'text-(--g-fg)/90'}`}>
                      {selectedTile.type === 'snake' ? 'Loss' : `$${formatMoney(calculatedProfit)}`}
                    </span>
                  </div>
                  <div className={`flex h-10 w-full items-center justify-between rounded-xl border px-3 ${
                    selectedTile.type === 'snake'
                      ? 'border-(--g-danger)/30 bg-(--g-danger)/10'
                      : 'border-white/10 bg-(--g-surface-2)'
                  }`}>
                    <span className={`font-mono text-xs font-bold ${selectedTile.type === 'snake' ? 'text-(--g-danger)' : 'text-white'}`}>
                      {selectedTile.type === 'snake' ? '0.00x (Loss)' : calculatedProfit.toFixed(8)}
                    </span>
                    <span className={`flex size-5 items-center justify-center rounded-full text-[10px] font-black ${
                      selectedTile.type === 'snake'
                        ? 'bg-(--g-danger)/20 text-(--g-danger)'
                        : 'bg-(--g-success)/20 text-(--g-success)'
                    }`}>
                      {selectedTile.type === 'snake' ? (
                        <SnakeHeadIcon color="var(--g-danger)" className="size-3.5" />
                      ) : (
                        '$'
                      )}
                    </span>
                  </div>
                </div>

                {/* Right: Chance (X / 36) */}
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-(--g-muted)">
                    <span>Chance</span>
                  </div>
                  <div className="flex h-10 w-full items-center justify-start rounded-xl border border-white/10 bg-(--g-surface-2) px-3 font-mono text-xs font-bold text-white">
                    {chanceWays} / 36
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
});
