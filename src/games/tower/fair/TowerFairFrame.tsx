import type { CSSProperties } from 'react';

import { GameParagraph, Tile3D, cn, formatMultiplier, type FairFrameProps } from '../../core';
import '../skin.css';
import { Tile, tileVisualFor } from '../components/TowerStage';
import type { TowerRow } from '../types';
import { TOTAL_ROWS, multiplierForRows, presetFor } from '../utils/tower';
import type { TowerFairResult } from './index';

const noop = () => undefined;

/** Static picture of a tower round: every row with its mines, the climbed path and the bust. */
export function TowerFairFrame({ snapshot }: FairFrameProps<TowerFairResult>) {
  const { difficulty, rows, rowsCleared, detonatedAt } = snapshot.result;
  const preset = presetFor(difficulty);
  const known = rows.length === TOTAL_ROWS;
  const layout: TowerRow[] = known
    ? rows
    : Array.from({ length: TOTAL_ROWS }, () => ({ mines: [], picked: null }));
  // The static frame is always a finished round: `idle` with the bust row (or none).
  const currentRow = detonatedAt != null ? detonatedAt : rowsCleared;
  const busted = detonatedAt != null;
  // Every pill is as wide as the top row's multiplier (the longest), so all of
  // them fit their text and the tile columns stay aligned. `ch` is a digit's width.
  const pillChars = formatMultiplier(multiplierForRows(difficulty, TOTAL_ROWS)).length;
  const pillWidth = `max(3.5rem, calc(${pillChars}ch + 0.5rem))`;

  return (
    <div className="flex w-full max-w-[380px] flex-col items-center gap-3">
      <div className="g-tower-tray relative w-full overflow-hidden p-1 frame-sm:p-2">
        <div className="flex flex-col gap-1.5">
          {layout
            .map((row, rowIdx) => ({ row, rowIdx }))
            .reverse()
            .map(({ row, rowIdx }) => {
              const cleared = rowIdx < rowsCleared;
              return (
                <div key={rowIdx} className="flex items-center justify-center gap-1 rounded-2xl py-1 frame-sm:gap-1.5 frame-sm:px-1">
                  <Tile3D
                    as="div"
                    tone="neutral"
                    state={cleared ? 'sunk' : 'idle'}
                    lift={3}
                    radius={999}
                    className="flex h-7 shrink-0 items-center justify-center whitespace-nowrap text-(length:--g-text-2xs) font-bold tabular-nums"
                    style={{
                      width: pillWidth,
                      ...(cleared
                        ? ({ '--tile': 'color-mix(in oklab, var(--g-tower-safe, var(--g-success)) 26%, var(--g-surface-3))' } as CSSProperties)
                        : null),
                      color: cleared ? 'var(--g-tower-safe, var(--g-success))' : 'var(--g-muted)',
                    }}
                  >
                    <span className="relative z-10">{formatMultiplier(multiplierForRows(difficulty, rowIdx + 1))}</span>
                  </Tile3D>
                  {Array.from({ length: preset.tilesPerRow }).map((_, tileIdx) => {
                    const visual = known
                      ? tileVisualFor(row, rowIdx, tileIdx, currentRow, 'idle', busted ? detonatedAt : null)
                      : 'hidden-future';
                    return (
                      <div key={tileIdx} className={cn('flex flex-1 [&>div]:h-9 [&>div]:sm:h-10')}>
                        <Tile visual={visual} disabled onClick={noop} />
                      </div>
                    );
                  })}
                </div>
              );
            })}
        </div>
      </div>
      <GameParagraph variant="hint" className="text-center">
        {busted
          ? `Bust on row ${detonatedAt + 1} of ${TOTAL_ROWS} · ${preset.label}`
          : `Cashed out after ${rowsCleared}/${TOTAL_ROWS} rows · ${preset.label}`}
      </GameParagraph>
    </div>
  );
}
