import {
  DIE_REST,
  Die3D,
  GameAsset,
  GameHeading,
  GameParagraph,
  Tile3D,
  cn,
  type FairFrameProps,
} from '../../core';
import '../skin.css';
import { DICE_FACES, DIE_SIZE, dieFace } from '../components/DiceFaces';
import { computeMultiplier, isWin, winChance } from '../utils/dice';
import type { DiceFairResult } from './index';

function Readout({ label, value }: { label: string; value: string }) {
  return (
    <div className="g-glass flex min-w-0 flex-1 flex-col gap-1 rounded-(--g-radius) px-2 py-2 frame-sm:px-3">
      <GameHeading as="span" variant="eyebrow" className="truncate whitespace-nowrap frame-max-sm:text-(length:--g-text-2xs) frame-max-sm:tracking-normal">
        {label}
      </GameHeading>
      <span className="font-(family-name:--g-font-heading) text-(length:--g-text-base) font-bold tabular-nums leading-none text-(--g-fg) frame-sm:text-(length:--g-text-lg)">
        {value}
      </span>
    </div>
  );
}

/** Static picture of a dice round: the roll over the target rail. */
export function DiceFairFrame({ snapshot }: FairFrameProps<DiceFairResult>) {
  const { roll, target, mode } = snapshot.result;
  const won = isWin(roll, target, mode);
  const isOver = mode === 'over';
  const pct = (n: number) => Math.max(0, Math.min(100, n));
  const loseZone = isOver ? { left: '0%', width: `${target}%` } : { left: `${target}%`, width: `${100 - target}%` };
  const winZone = isOver ? { left: `${target}%`, width: `${100 - target}%` } : { left: '0%', width: `${target}%` };
  const face = dieFace(roll);

  return (
    <div className="flex w-full max-w-[520px] flex-col items-center">
      <GameHeading
        as="span"
        variant="stage-value"
        className={cn('text-(length:--g-text-5xl) frame-sm:text-(length:--g-text-6xl)', won ? 'text-(--g-success)' : 'text-(--g-danger)')}
      >
        {roll.toFixed(2)}
      </GameHeading>
      <GameParagraph variant="hint" className="mt-2">
        {won ? 'Cleared' : 'Missed'} {isOver ? 'over' : 'under'} {target.toFixed(2)}
      </GameParagraph>

      <div className="relative mt-10 w-full px-3 pb-6">
        <div className="g-dice-rail relative h-6 rounded-full bg-(--g-input)">
          <div className="absolute inset-[3px] overflow-hidden rounded-full">
            <div className="g-dice-zone absolute top-0 h-full" style={{ ...loseZone, ['--zone' as string]: 'var(--g-danger)' }} />
            <div className="g-dice-zone absolute top-0 h-full" style={{ ...winZone, ['--zone' as string]: 'var(--g-success)' }} />
          </div>
        </div>

        <div
          className="absolute top-3 -translate-x-1/2 -translate-y-1/2"
          style={{ left: `calc(12px + (100% - 24px) * ${pct(target) / 100})` }}
        >
          <GameAsset
            slot="dice-handle"
            data={{ pct: pct(target) }}
            className="h-11 w-6"
            fallback={
              <Tile3D
                as="div"
                tone="neutral"
                lift={4}
                radius={8}
                className="g-dice-handle grid h-11 w-6 place-items-center"
                style={{ ['--tile' as string]: 'var(--g-dh-base)' }}
              >
                <span className="flex gap-0.5">
                  <i className="g-dice-grip h-4 w-px" />
                  <i className="g-dice-grip h-4 w-px" />
                  <i className="g-dice-grip h-4 w-px" />
                </span>
              </Tile3D>
            }
          />
        </div>

        <div
          className="absolute top-3 -translate-x-1/2 -translate-y-1/2"
          style={{ left: `calc(12px + (100% - 24px) * ${pct(roll) / 100})` }}
        >
          <div className="relative flex flex-col items-center">
            <span className="absolute -top-9 whitespace-nowrap rounded-[6px] bg-(--g-fg) px-2 py-0.5 text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-bold tabular-nums text-(--g-bg)">
              {roll.toFixed(2)}
            </span>
            <div className="g-halo relative" style={{ ['--halo' as string]: won ? 'var(--g-success)' : 'var(--g-danger)' }}>
              <Die3D
                size={DIE_SIZE}
                faces={DICE_FACES}
                value={face}
                animate={{ rotateX: DIE_REST[face].x - 18, rotateY: DIE_REST[face].y + 24 }}
                transition={{ duration: 0 }}
              />
            </div>
          </div>
        </div>

        <div className="mt-3 flex justify-between px-1 text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold tabular-nums text-(--g-muted)">
          <span>0</span>
          <span>25</span>
          <span>50</span>
          <span>75</span>
          <span>100</span>
        </div>
      </div>

      <div className="flex w-full gap-2">
        <Readout label="Multiplier" value={won ? `${computeMultiplier(target, mode).toFixed(2)}x` : '0.00x'} />
        <Readout label={isOver ? 'Roll over' : 'Roll under'} value={target.toFixed(2)} />
        <Readout label="Win chance" value={`${(winChance(target, mode) * 100).toFixed(2)}%`} />
      </div>
    </div>
  );
}
