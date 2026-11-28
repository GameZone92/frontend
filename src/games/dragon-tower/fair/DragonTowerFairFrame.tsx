import type { ReactNode } from 'react';
import type { FairFrameProps } from '../../core';
import { TOTAL_ROWS, presetFor } from '../utils/dragonTower';
import type { DragonTowerFairResult } from './index';
import {
  DragonEgg,
  DragonHead,
  StoneParapet,
  StoneTileSurface,
  ToxicSkull,
} from '../components/DragonTowerGraphics';

export function DragonTowerFairFrame({
  snapshot,
}: FairFrameProps<DragonTowerFairResult>) {
  const { difficulty, rows, rowsCleared, detonatedAt } = snapshot.result;
  const preset = presetFor(difficulty);
  const known = rows && rows.length === TOTAL_ROWS;
  const layout = known
    ? rows
    : Array.from({ length: TOTAL_ROWS }, () => ({ mines: [], picked: null }));
  const busted = detonatedAt != null;

  return (
    <div className="flex w-full max-w-[420px] flex-col items-center gap-2 select-none">
      <div className="-mb-2.5 z-20">
        <DragonHead
          glowing={false}
          mood={busted ? 'lose' : snapshot.outcome === 'win' ? 'win' : 'neutral'}
        />
      </div>

      <div className="w-full rounded-2xl bg-[#141d25] border-2 border-[#2c3c4b] shadow-xl p-2">
        <StoneParapet />

        <div className="flex flex-col gap-1 mt-1.5">
          {layout
            .map((row, rowIdx) => ({ row, rowIdx }))
            .reverse()
            .map(({ row, rowIdx }) => {
              const cleared = rowIdx < rowsCleared;
              const isDetonatedRow = detonatedAt === rowIdx;

              return (
                <div
                  key={rowIdx}
                  className="flex items-center gap-1.5 w-full h-8"
                >
                  <div className="flex flex-1 items-center gap-1 h-full">
                    {Array.from({ length: preset.tilesPerRow }).map((_, tileIdx) => {
                      const isPicked = row.picked === tileIdx;
                      const isMine = row.mines.includes(tileIdx);

                      let tileContent: ReactNode = null;
                      let isTileDetonated = false;

                      if (isDetonatedRow && isPicked) {
                        isTileDetonated = true;
                        tileContent = <ToxicSkull className="size-7" />;
                      } else if (cleared && isPicked) {
                        tileContent = <DragonEgg className="size-5" />;
                      } else if (isMine) {
                        tileContent = <ToxicSkull faded className="size-6" />;
                      } else {
                        tileContent = <DragonEgg faded className="size-4" />;
                      }

                      return (
                        <div
                          key={tileIdx}
                          className="relative flex-1 h-full flex items-center justify-center"
                        >
                          <StoneTileSurface
                            active={false}
                            detonated={isTileDetonated}
                            cleared={cleared}
                          />
                          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            {tileContent}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
