import type { ReactNode } from 'react';

import { GameAsset, type DieValue } from '../../core';

const PIP_CELLS: Record<DieValue, Array<[number, number]>> = {
  1: [[1, 1]],
  2: [[0, 0], [2, 2]],
  3: [[0, 0], [1, 1], [2, 2]],
  4: [[0, 0], [0, 2], [2, 0], [2, 2]],
  5: [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]],
  6: [[0, 0], [0, 2], [1, 0], [1, 2], [2, 0], [2, 2]],
};

export const DIE_SIZE = 40;

/** Face value shown on the die for a roll (0–99.99 → 1–6). */
// eslint-disable-next-line react-refresh/only-export-components
export const dieFace = (roll: number) => ((Math.floor(roll) % 6) + 1) as DieValue;

export function DicePips({ value }: { value: DieValue }) {
  const pip = DIE_SIZE * 0.15;
  return (
    <div className="grid h-[68%] w-[68%] grid-cols-3 grid-rows-3 place-items-center" aria-hidden>
      {PIP_CELLS[value].map(([r, c]) => (
        <span
          key={`${r}-${c}`}
          className="g-pip"
          style={{ width: pip, height: pip, gridRow: r + 1, gridColumn: c + 1 }}
        />
      ))}
    </div>
  );
}

/** Skin-able faces: each is the `die-face-N` slot, falling back to the pips. */
// eslint-disable-next-line react-refresh/only-export-components
export const DICE_FACES = Object.fromEntries(
  ([1, 2, 3, 4, 5, 6] as DieValue[]).map((v) => [
    v,
    <GameAsset
      key={v}
      slot={`die-face-${v}`}
      data={{ value: v }}
      className="size-[76%]"
      fallback={<DicePips value={v} />}
    />,
  ]),
) as Record<DieValue, ReactNode>;
