import type { ReactNode } from 'react';
import {
  StageResultToast,
  StageStatus,
  cn,
  formatMoney,
  formatMultiplier,
} from '../../core';
import { useDragonTowerStore } from '../store/dragonTowerStore';
import { TOTAL_ROWS, presetFor } from '../utils/dragonTower';
import {
  CaveDecorations,
  DragonEgg,
  DragonParapetHeader,
  StoneTileSurface,
  ToxicSkull,
} from './DragonTowerGraphics';

export function DragonTowerStage() {
  const status = useDragonTowerStore((s) => s.status);
  const rows = useDragonTowerStore((s) => s.rows);
  const currentRow = useDragonTowerStore((s) => s.currentRow);
  const detonatedAt = useDragonTowerStore((s) => s.detonatedAt);
  const roundDifficulty = useDragonTowerStore((s) => s.roundDifficulty);
  const difficulty = useDragonTowerStore((s) => s.difficulty);
  const lastResult = useDragonTowerStore((s) => s.lastResult);
  const pickTile = useDragonTowerStore((s) => s.pickTile);
  const startGame = useDragonTowerStore((s) => s.startGame);
  const isSubmitting = useDragonTowerStore((s) => s.isSubmitting);

  const isPlaying = status === 'playing';
  const effectiveDifficulty = isPlaying ? roundDifficulty : difficulty;
  const preset = presetFor(effectiveDifficulty);
  const tilesPerRow = preset.tilesPerRow;

  // Determine dragon creature mood
  const dragonMood =
    detonatedAt != null
      ? 'lose'
      : lastResult?.kind === 'win'
      ? 'win'
      : 'neutral';

  const handleTileClick = (rowIdx: number, tileIdx: number) => {
    if (isSubmitting) return;
    if (isPlaying) {
      if (rowIdx === currentRow) {
        pickTile(rowIdx, tileIdx);
      }
    } else {
      // If idle, clicking bottom row (row 0) auto starts the climb!
      if (rowIdx === 0) {
        const started = startGame();
        if (started) {
          setTimeout(() => {
            useDragonTowerStore.getState().pickTile(0, tileIdx);
          }, 50);
        }
      }
    }
  };

  // 9 rows displayed from top (Row 8) down to bottom (Row 0)
  const rowIndices = Array.from({ length: TOTAL_ROWS }, (_, i) => TOTAL_ROWS - 1 - i);

  return (
    <div className="relative flex w-full flex-col items-center justify-center min-h-[480px] sm:min-h-[540px] pt-8 sm:pt-10 pb-4 px-2 sm:px-4 select-none overflow-hidden bg-[#202323]">
      {/* Cavern Atmospheric Background */}
      <CaveDecorations mood={dragonMood} />

      {/* Main Tower Container */}
      <div className="relative z-10 flex w-[90%] sm:w-full max-w-[360px] sm:max-w-[480px] flex-col items-center">
        {/* Stone Tower Castle Frame */}
        <div className="relative w-full rounded-2xl bg-[#232727] border-2 sm:border-[3px] border-[#313738] shadow-2xl overflow-visible p-1.5 sm:p-2.5">
          {/* Authentic Dragon Parapet Header: Dragon Head, Claws gripping masonry blocks, Expansive Wings & Roaring Fire Breath */}
          <DragonParapetHeader glowing={isPlaying} mood={dragonMood} />

          {/* 9 Stone Rows */}
          <div className="flex flex-col gap-1 sm:gap-1.5 mt-1 sm:mt-1.5 overflow-visible">
            {rowIndices.map((rowIdx) => {
              const row = rows[rowIdx];
              const isCurrent = isPlaying && rowIdx === currentRow;
              const isCleared = rowIdx < currentRow;
              const isBustRow = detonatedAt === rowIdx;
              const isFinished = !isPlaying && (detonatedAt != null || lastResult != null);
              const isLatestClearedPick = isPlaying && rowIdx === (currentRow - 1);

              return (
                <div
                  key={rowIdx}
                  className={cn(
                    'flex items-center gap-1 sm:gap-1.5 w-full h-10 sm:h-12 overflow-visible',
                    isBustRow ? 'relative z-30' : 'relative z-10',
                  )}
                >
                  {/* Tile Columns - fills entire width matching Stake */}
                  <div className="flex flex-1 items-center gap-1 sm:gap-1.5 h-full overflow-visible">
                    {Array.from({ length: tilesPerRow }).map((_, tileIdx) => {
                      const isPicked = row?.picked === tileIdx;
                      const isMine = row?.mines.includes(tileIdx);

                      // Determine what to display inside the tile
                      let content: ReactNode = null;
                      let isTileActive = false;
                      let isTileDetonated = false;
                      let isTileCleared = false;

                      if (isPlaying) {
                        if (isCurrent) {
                          isTileActive = true;
                        } else if (isCleared) {
                          isTileCleared = true;
                          if (isPicked) {
                            content = (
                              <DragonEgg
                                isOpening={isLatestClearedPick}
                                className="size-9 sm:size-11"
                              />
                            );
                          }
                        }
                      } else if (isFinished && row) {
                        // When skull appears / game finishes, background of all tiles changes to the dark open stone color
                        isTileCleared = true;

                        if (isBustRow && isPicked) {
                          // The exact tile where player detonated on bust - flames and sparks leap far above the pill
                          isTileDetonated = true;
                          content = (
                            <ToxicSkull
                              isBursting={true}
                              className="w-28 sm:w-32 h-28 sm:h-32 overflow-visible pointer-events-none"
                            />
                          );
                        } else if (isPicked && !isMine) {
                          // Player's cleared safe picks
                          content = <DragonEgg className="size-9 sm:size-11" />;
                        } else if (!isMine) {
                          // All other safe tiles in all rows reveal only eggs (faded)
                          content = <DragonEgg faded className="size-8.5 sm:size-10.5" />;
                        } else {
                          // Unpicked mines are never shown as skulls (empty clean stone tile)
                          content = null;
                        }
                      }

                      return (
                        <button
                          key={tileIdx}
                          type="button"
                          disabled={isSubmitting || (isPlaying && !isCurrent) || (!isPlaying && rowIdx !== 0)}
                          onClick={() => handleTileClick(rowIdx, tileIdx)}
                          className={cn(
                            'relative flex-1 h-full flex items-center justify-center p-0 m-0 border-0 outline-none transition-transform active:scale-95 overflow-visible',
                            isTileDetonated && 'z-30',
                            isCurrent && 'cursor-pointer hover:brightness-110',
                            !isPlaying && rowIdx === 0 && 'cursor-pointer hover:border-emerald-500/50',
                          )}
                        >
                          <StoneTileSurface
                            active={isTileActive}
                            detonated={isTileDetonated}
                            cleared={isTileCleared}
                          />
                          {content && (
                            <div
                              className={cn(
                                'absolute inset-0 flex items-center justify-center pointer-events-none overflow-visible',
                                isTileDetonated ? 'z-40' : 'z-10',
                              )}
                            >
                              {content}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Stone Base Pedestal */}
          <div className="mt-2 h-4 sm:h-5 w-full bg-gradient-to-r from-[#232727] via-[#333a3c] to-[#232727] rounded-b-xl border-t border-[#3c4446] flex items-center justify-center">
            <div className="w-16 h-1 bg-[#42494A]/60 rounded-full" />
          </div>
        </div>
      </div>

      {/* Result Toast Modal */}
      {lastResult && (
        <StageResultToast
          show={!isPlaying && (lastResult != null || detonatedAt != null)}
          resultKey={`${lastResult.kind}-${lastResult.multiplier}-${lastResult.rowsCleared}-${lastResult.amount}`}
          tone={lastResult.kind === 'win' ? (lastResult.multiplier >= 10 ? 'gold' : 'win') : 'loss'}
          label={lastResult.kind === 'win' ? 'CASHED OUT' : 'BUSTED'}
          value={
            lastResult.kind === 'win'
              ? `+$${formatMoney(lastResult.amount)} (${formatMultiplier(lastResult.multiplier)})`
              : '0.00x'
          }
        />
      )}
    </div>
  );
}

/** Stage Top Status badge for Dragon Tower header (matching /bars style) */
export function DragonTowerStatus() {
  const status = useDragonTowerStore((s) => s.status);
  const currentRow = useDragonTowerStore((s) => s.currentRow);
  const lastResult = useDragonTowerStore((s) => s.lastResult);
  const detonatedAt = useDragonTowerStore((s) => s.detonatedAt);

  if (status === 'playing') {
    return (
      <StageStatus tone="accent" live>
        Row {currentRow + 1} / {TOTAL_ROWS}
      </StageStatus>
    );
  }
  if (lastResult?.kind === 'win') {
    return (
      <StageStatus tone="win">
        WIN ${formatMoney(lastResult.amount)} ({formatMultiplier(lastResult.multiplier).toUpperCase()})
      </StageStatus>
    );
  }
  if (detonatedAt != null || lastResult?.kind === 'loss') {
    return <StageStatus tone="loss">0.00x · Busted</StageStatus>;
  }
  return <StageStatus>Pick Row 1</StageStatus>;
}
