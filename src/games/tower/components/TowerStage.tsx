import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { motion } from 'framer-motion';
import {
  AuthPromptHost,
  Bomb3D,
  GameAsset,
  Gem3D,
  GameParagraph,
  StageResultToast,
  StageStatus,
  Tile3D,
  cn,
  formatMoney,
  formatMultiplier,
  useGameAuthed,
} from '../../core';
import '../skin.css';
import { useTowerStore } from '../store/towerStore';
import type { TowerRow } from '../types';
import { TOTAL_ROWS, multiplierForRows, presetFor } from '../utils/tower';

export type TileVisual =
  | 'hidden-future'
  | 'hidden-active'
  | 'safe-picked'
  | 'safe-revealed'
  | 'mine-detonated'
  | 'mine-revealed';

export interface TileProps {
  visual: TileVisual;
  disabled: boolean;
  onClick: () => void;
  delay?: number;
}

/** One step of a tower row (store-free; also used by the fair frame). */
export function Tile({ visual, disabled, onClick, delay = 0 }: TileProps) {
  const isSafe = visual === 'safe-picked' || visual === 'safe-revealed';
  const isMine = visual === 'mine-detonated' || visual === 'mine-revealed';
  const faded = visual === 'mine-revealed';
  const sunk = isSafe || isMine;

  const stepDot = <span className="size-1.5 rounded-full bg-(--g-fg)/10" />;

  const renderIcon = () => {
    if (visual === 'safe-revealed') return stepDot;
    if (sunk) {
      return (
        <motion.span
          key={visual}
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: [0.3, 1.2, 1], opacity: faded ? 0.4 : 1 }}
          transition={{ duration: 0.4, delay, ease: 'easeOut' }}
          className="flex items-center justify-center"
        >
          {isMine ? (
            <GameAsset
              slot="tower-trap"
              data={{ lit: visual === 'mine-detonated', faded }}
              className="size-6 frame-sm:size-8"
              fallback={
                <Bomb3D size={32} lit={visual === 'mine-detonated'} className="size-6 frame-sm:size-8" />
              }
            />
          ) : (
            <Gem3D tone="success" size={32} className="size-6 frame-sm:size-8" />
          )}
        </motion.span>
      );
    }
    if (visual === 'hidden-active') {
      return (
        <motion.span
          animate={{ opacity: [0.35, 1, 0.35] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          className="g-tower-pulse size-2 rounded-full"
        />
      );
    }
    return stepDot;
  };

  return (
    <div className="relative h-11 flex-1 frame-sm:h-14">
      <Tile3D
        onClick={onClick}
        disabled={disabled}
        state={sunk ? 'sunk' : 'idle'}
        lift={visual === 'hidden-future' ? 3 : 5}
        style={
          {
            '--tile':
              visual === 'mine-detonated'
                ? 'color-mix(in oklab, var(--g-tower-danger, var(--g-danger)) 62%, var(--g-surface-3))'
                : visual === 'safe-picked'
                  ? 'color-mix(in oklab, var(--g-tower-safe, var(--g-success)) 26%, var(--g-surface-3))'
                  : undefined,
          } as CSSProperties
        }
        aria-label={sunk ? (isMine ? 'Mine' : 'Safe tile') : 'Pick tile'}
        className="flex size-full items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-(--g-accent)/70 disabled:cursor-default"
      >
        {sunk ? null : (
          <GameAsset
            slot="tower-step-hidden"
            data={{ active: visual === 'hidden-active' }}
            className="pointer-events-none absolute inset-0 size-full"
            fallback={null}
          />
        )}
        {renderIcon()}
      </Tile3D>
      {visual === 'mine-detonated' ? (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-xl border-4 border-[color:var(--g-tower-danger,var(--g-danger))]"
          initial={{ scale: 0.6, opacity: 0.9 }}
          animate={{ scale: 3.2, opacity: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
      ) : null}
    </div>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function tileVisualFor(
  row: TowerRow,
  rowIdx: number,
  tileIdx: number,
  currentRow: number,
  status: 'idle' | 'playing',
  detonatedAt: number | null,
): TileVisual {
  const isMine = row.mines.includes(tileIdx);
  const isPicked = row.picked === tileIdx;

  if (status === 'idle' && (detonatedAt != null || row.mines.length > 0)) {
    if (detonatedAt != null && rowIdx === detonatedAt && isPicked) return 'mine-detonated';
    if (isMine) return 'mine-revealed';
    if (isPicked) return 'safe-picked';
    if (rowIdx < currentRow) return 'safe-revealed';
    return 'hidden-future';
  }

  if (rowIdx < currentRow) {
    if (isPicked) return 'safe-picked';
    return 'safe-revealed';
  }
  if (rowIdx === currentRow && status === 'playing') {
    return 'hidden-active';
  }
  if (status === 'idle' && detonatedAt == null && rowIdx === 0) {
    return 'hidden-active';
  }
  return 'hidden-future';
}

/** READY / CLIMBING / WIN / BUST pill for the stage header. */
export function TowerStatus() {
  const status = useTowerStore((s) => s.status);
  const currentRow = useTowerStore((s) => s.currentRow);
  const lastResult = useTowerStore((s) => s.lastResult);
  if (status === 'playing') {
    return (
      <StageStatus tone="info" live>
        Climbing · Row {currentRow + 1}/{TOTAL_ROWS}
      </StageStatus>
    );
  }
  if (lastResult == null) return <StageStatus>Ready</StageStatus>;
  return lastResult.kind === 'win' ? (
    <StageStatus tone="win">Win</StageStatus>
  ) : (
    <StageStatus tone="loss">Bust</StageStatus>
  );
}

const VISIBLE_ROWS = 5;

export function TowerStage() {
  const isAuthed = useGameAuthed();
  const status = useTowerStore((s) => s.status);
  const rows = useTowerStore((s) => s.rows);
  const currentRow = useTowerStore((s) => s.currentRow);
  const detonatedAt = useTowerStore((s) => s.detonatedAt);
  const difficulty = useTowerStore((s) => s.difficulty);
  const roundDifficulty = useTowerStore((s) => s.roundDifficulty);
  const lastResult = useTowerStore((s) => s.lastResult);
  const bet = useTowerStore((s) => s.bet);
  const pickTile = useTowerStore((s) => s.pickTile);
  const startClimbAndPickTile = useTowerStore((s) => s.startClimbAndPickTile);
  const isSubmitting = useTowerStore((s) => s.isSubmitting);
  const isHydrating = useTowerStore((s) => s.isHydrating);

  const [authOpen, setAuthOpen] = useState(false);

  const isPlaying = status === 'playing';
  const showResult = status === 'idle' && lastResult != null;
  const isWin = lastResult?.kind === 'win';

  const layoutDifficulty = rows.length > 0 ? roundDifficulty : difficulty;
  const preset = presetFor(layoutDifficulty);

  const previewRows: TowerRow[] =
    rows.length > 0
      ? rows
      : Array.from({ length: TOTAL_ROWS }, () => ({ mines: [], picked: null }));

  const handleTileClick = (rowIdx: number, tileIdx: number) => {
    if (!isAuthed) {
      setAuthOpen(true);
      return;
    }
    if (isSubmitting || isHydrating) return;
    if (isPlaying) {
      if (rowIdx === currentRow) {
        void pickTile(rowIdx, tileIdx);
      }
    } else {
      if (rowIdx === 0) {
        void startClimbAndPickTile(tileIdx);
      }
    }
  };

  const innerRowsRef = useRef<HTMLDivElement>(null);
  const [rowStride, setRowStride] = useState(66);

  useEffect(() => {
    const inner = innerRowsRef.current;
    if (!inner) return;
    const measure = () => {
      const child = inner.firstElementChild as HTMLElement | null;
      if (!child) return;
      const gap = parseFloat(getComputedStyle(inner).rowGap || '0') || 0;
      setRowStride(child.offsetHeight + gap);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(inner);
    return () => ro.disconnect();
  }, []);

  const shiftRows = Math.max(0, Math.min(VISIBLE_ROWS - 1, TOTAL_ROWS - 1 - currentRow));
  const innerTranslateY = -shiftRows * rowStride;
  const busted = status === 'idle' && detonatedAt != null;

  return (
    <>
      <div className="g-tower-persp w-full max-w-[min(320px,88vw)] frame-sm:max-w-[460px]">
        <div
          className={cn(
            'g-tower-tray relative h-[316px] overflow-hidden px-2 frame-sm:h-[404px] frame-sm:px-3',
            busted && 'g-anim-shake',
          )}
        >
          <div
            ref={innerRowsRef}
            className="relative flex flex-col gap-1.5 pt-1 frame-sm:gap-2"
            style={{
              transform: `translateY(${innerTranslateY}px)`,
              transition: 'transform 450ms cubic-bezier(0.18, 0.84, 0.31, 1)',
            }}
          >
            {previewRows
              .map((row, rowIdx) => ({ row, rowIdx }))
              .slice()
              .reverse()
              .map(({ row, rowIdx }) => {
                const isActive = isPlaying && rowIdx === currentRow;
                const isIdleBottomRow = !isPlaying && rowIdx === 0;
                const isRowInteractive = isActive || isIdleBottomRow;
                const isFuture = isPlaying && rowIdx > currentRow;
                const cleared =
                  rowIdx < currentRow ||
                  (busted && row.picked != null && detonatedAt !== rowIdx);

                return (
                  <div
                    key={rowIdx}
                    className={cn(
                      'relative flex items-center justify-center gap-1.5 rounded-2xl px-1 py-1.5 transition-opacity frame-sm:gap-2 frame-sm:py-2',
                      !isRowInteractive && isFuture && 'opacity-60',
                      isRowInteractive && 'g-tower-row-active',
                    )}
                  >
                    <Tile3D
                      as="div"
                      tone={isRowInteractive ? 'accent' : 'neutral'}
                      state={isRowInteractive ? 'idle' : cleared ? 'sunk' : 'idle'}
                      lift={isRowInteractive ? 5 : 3}
                      radius={999}
                      className="flex h-8 w-14 shrink-0 items-center justify-center text-(length:--g-text-2xs) font-bold tabular-nums frame-sm:h-9 frame-sm:w-16 frame-sm:text-(length:--g-text-xs) frame-sm:[line-height:var(--tw-leading,var(--g-lh-xs))]"
                      style={{
                        ...(cleared && !isRowInteractive
                          ? ({ '--tile': 'color-mix(in oklab, var(--g-tower-safe, var(--g-success)) 26%, var(--g-surface-3))' } as CSSProperties)
                          : null),
                        color: isRowInteractive
                          ? 'var(--g-fg)'
                          : cleared
                            ? 'var(--g-tower-safe, var(--g-success))'
                            : 'var(--g-muted)',
                      }}
                    >
                      <GameAsset
                        slot="tower-multiplier-pill"
                        data={{
                          active: isRowInteractive,
                          cleared,
                          multiplier: multiplierForRows(layoutDifficulty, rowIdx + 1),
                          row: rowIdx + 1,
                        }}
                        className="pointer-events-none absolute inset-0 size-full"
                        fallback={null}
                      />
                      <span className="relative z-10">
                        {formatMultiplier(multiplierForRows(layoutDifficulty, rowIdx + 1))}
                      </span>
                    </Tile3D>

                    {Array.from({ length: preset.tilesPerRow }).map((_, tileIdx) => {
                      const visual = tileVisualFor(
                        row,
                        rowIdx,
                        tileIdx,
                        currentRow,
                        status,
                        detonatedAt,
                      );
                      const clickable = isRowInteractive && !isSubmitting && !isHydrating;
                      return (
                        <Tile
                          key={tileIdx}
                          visual={visual}
                          disabled={!clickable}
                          onClick={() => handleTileClick(rowIdx, tileIdx)}
                          delay={Math.abs(tileIdx - (row.picked ?? 0)) * 0.04}
                        />
                      );
                    })}
                  </div>
                );
              })}
          </div>
          <div
            aria-hidden
            className="g-tower-fade g-deco pointer-events-none absolute inset-x-0 top-0 h-12"
          />
        </div>
      </div>

      <GameParagraph variant="hint" className="mt-4 flex min-h-10 max-w-[420px] items-center justify-center px-3 text-center frame-sm:mt-6">
        {isPlaying
          ? currentRow === 0
            ? `Pick a tile in row 1 to start climbing — ${preset.hint}`
            : `Cleared ${currentRow}/${TOTAL_ROWS} · cash out to bank $${formatMoney(bet * multiplierForRows(roundDifficulty, currentRow))}`
          : showResult
            ? isWin
              ? `Cashed out at ${formatMultiplier(lastResult.multiplier)} after ${lastResult.rowsCleared}/${TOTAL_ROWS} rows`
              : `Bust on row ${(lastResult.rowsCleared ?? 0) + 1} of ${TOTAL_ROWS}`
            : `Pick a tile on row 1 or click Start Climb — ${preset.hint}`}
      </GameParagraph>

      <StageResultToast
        show={showResult}
        resultKey={`${lastResult?.kind}-${lastResult?.multiplier}-${lastResult?.rowsCleared}`}
        tone={isWin ? 'win' : 'loss'}
        label={isWin ? 'Cashed out' : 'Busted'}
        value={`${isWin ? '+' : '−'}$${formatMoney(lastResult?.amount ?? 0)}`}
        detail={isWin ? formatMultiplier(lastResult?.multiplier ?? 0) : undefined}
      />

      <AuthPromptHost open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
