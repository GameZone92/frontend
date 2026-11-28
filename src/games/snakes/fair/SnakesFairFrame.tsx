import {
  GameHeading,
  GameParagraph,
  formatMultiplier,
  formatMoney,
  cn,
  type FairFrameProps,
} from '../../core';
import { SnakeHeadIcon } from '../components/SnakesStage';
import { generateSnakesBoard } from '../utils/snakes';
import type { SnakesFairResult } from './index';

// 4x4 Circuit Grid Map for 12 tiles in clockwise order
const TILE_GRID_POSITIONS: Record<number, { col: number; row: number }> = {
  0: { col: 1, row: 1 }, // Start: Top-Left
  1: { col: 2, row: 1 },
  2: { col: 3, row: 1 },
  3: { col: 4, row: 1 },
  4: { col: 4, row: 2 },
  5: { col: 4, row: 3 },
  6: { col: 4, row: 4 },
  7: { col: 3, row: 4 },
  8: { col: 2, row: 4 },
  9: { col: 1, row: 4 },
  10: { col: 1, row: 3 },
  11: { col: 1, row: 2 },
};

export function SnakesFairFrame({ snapshot }: FairFrameProps<SnakesFairResult>) {
  const { difficulty, rollsCompleted, finalPosition, rolls = [] } = snapshot.result;
  const won = snapshot.outcome === 'win';

  const { tiles } = generateSnakesBoard(difficulty);

  // Set of landed positions
  const landedTiles = new Set(rolls.map((r) => r.toPosition));

  return (
    <div className="flex w-full max-w-[420px] flex-col items-center gap-3 text-center">
      {/* Top Banner Outcome */}
      <div className="flex flex-col items-center gap-1.5">
        <GameHeading
          as="span"
          variant="stage-value"
          className={cn(
            'text-3xl font-black tracking-tight',
            won ? 'text-emerald-400' : 'text-(--g-danger)',
          )}
        >
          {won ? formatMultiplier(snapshot.multiplier) : 'BITTEN'}
        </GameHeading>
        {!won && (
          <SnakeHeadIcon
            color="var(--g-danger)"
            className="size-10 drop-shadow-[0_4px_16px_color-mix(in_oklab,var(--g-danger)_50%,transparent)]"
          />
        )}
        <GameParagraph variant="hint" className="mt-0.5 text-xs">
          {won
            ? `Cashed out after ${rollsCompleted} roll${rollsCompleted === 1 ? '' : 's'}`
            : `Snake encountered at Tile #${finalPosition}`}
        </GameParagraph>
      </div>

      {/* Mini Visual Circuit Board (4x4 Grid) */}
      <div className="relative aspect-square w-full max-w-[280px] rounded-2xl border border-white/10 bg-black/40 p-2 shadow-inner">
        <div className="grid size-full grid-cols-4 grid-rows-4 gap-1.5">
          {tiles.map((tile) => {
            const gridPos = TILE_GRID_POSITIONS[tile.index]!;
            const isFinalTile = tile.index === finalPosition;
            const hasLanded = landedTiles.has(tile.index);
            const isSnake = tile.type === 'snake';
            const isStart = tile.type === 'start';

            return (
              <div
                key={tile.index}
                style={{
                  gridColumn: gridPos.col,
                  gridRow: gridPos.row,
                }}
                className={cn(
                  'relative flex flex-col items-center justify-center rounded-lg border text-center transition-all',
                  isFinalTile
                    ? isSnake
                      ? 'border-(--g-danger) bg-(--g-danger)/30 text-(--g-danger) ring-2 ring-(--g-danger) shadow-[0_0_12px_color-mix(in_oklab,var(--g-danger)_60%,transparent)]'
                      : 'border-emerald-500 bg-emerald-500/30 text-emerald-300 ring-2 ring-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.5)]'
                    : hasLanded
                    ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-200'
                    : isSnake
                    ? 'border-(--g-danger)/25 bg-(--g-danger)/15 text-(--g-danger)'
                    : 'border-white/5 bg-white/5 text-white/70',
                )}
              >
                {/* Content */}
                {isStart ? (
                  <span className="text-[10px] font-black text-emerald-400">▶</span>
                ) : isSnake ? (
                  <SnakeHeadIcon
                    color="var(--g-danger)"
                    className="size-4 drop-shadow-[0_0_6px_color-mix(in_oklab,var(--g-danger)_40%,transparent)]"
                  />
                ) : (
                  <span className="font-mono text-[9px] font-bold">
                    {tile.multiplier.toFixed(2)}x
                  </span>
                )}
              </div>
            );
          })}

          {/* Center Arena Information */}
          <div
            style={{
              gridColumn: '2 / span 2',
              gridRow: '2 / span 2',
            }}
            className="flex flex-col items-center justify-center rounded-xl border border-white/10 bg-white/5 p-1.5"
          >
            <span className="text-[9px] font-bold uppercase tracking-wider text-white/40">
              Final Multiplier
            </span>
            <span
              className={cn(
                'font-mono text-base font-black',
                won ? 'text-emerald-400' : 'text-(--g-danger)',
              )}
            >
              {won ? `${snapshot.multiplier.toFixed(2)}x` : '0.00x'}
            </span>
          </div>
        </div>
      </div>

      {/* Sequential Roll Log */}
      {rolls.length > 0 && (
        <div className="flex w-full flex-wrap items-center justify-center gap-1.5 pt-1">
          {rolls.map((r, idx) => (
            <div
              key={idx}
              className={cn(
                'flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-mono',
                r.landedType === 'snake'
                  ? 'border-(--g-danger)/40 bg-(--g-danger)/20 text-(--g-danger)'
                  : 'border-emerald-500/30 bg-emerald-950/30 text-emerald-300',
              )}
            >
              <span className="text-[9px] text-white/40">R{r.rollNumber}:</span>
              <span>
                [{r.dice[0]}+{r.dice[1]}={r.sum}]
              </span>
              <span>→</span>
              <span className="flex items-center gap-1">
                {r.landedType === 'snake' ? (
                  <>
                    <SnakeHeadIcon color="var(--g-danger)" className="size-3.5 inline-block" />
                    <span>Snake</span>
                  </>
                ) : (
                  `${r.tileMultiplier}x`
                )}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Summary Stats Bottom Strip */}
      <div className="grid w-full grid-cols-3 gap-2 rounded-xl border border-white/10 bg-white/5 p-2.5 text-left">
        <div>
          <span className="text-[9px] uppercase font-bold tracking-wider text-white/40">
            Difficulty
          </span>
          <p className="font-semibold text-xs capitalize text-emerald-400">{difficulty}</p>
        </div>
        <div>
          <span className="text-[9px] uppercase font-bold tracking-wider text-white/40">
            Rolls Done
          </span>
          <p className="font-mono font-semibold text-xs text-white/80">{rollsCompleted}/5</p>
        </div>
        <div>
          <span className="text-[9px] uppercase font-bold tracking-wider text-white/40">
            Payout
          </span>
          <p
            className={cn(
              'font-mono font-semibold text-xs',
              won ? 'text-emerald-400' : 'text-white/40',
            )}
          >
            ${formatMoney(snapshot.payout)}
          </p>
        </div>
      </div>
    </div>
  );
}
