import {
  GameAsset,
  GameHeading,
  GameParagraph,
  GroundShadow,
  Orb3D,
  Tile3D,
  cn,
  type FairFrameProps,
} from '../../core';
import '../skin.css';
import { LimboOrb } from '../components/LimboOrb';
import { MARKER_COLOR, MAX_TARGET, winChance } from '../utils/limbo';
import type { LimboFairResult } from './index';

const fmtMult = (n: number) => `${n.toFixed(2)}x`;

function Readout({ label, value }: { label: string; value: string }) {
  return (
    <div className="g-glass g-limbo-tex flex min-w-0 flex-1 flex-col gap-1 rounded-(--g-radius) px-2 py-2 frame-sm:px-3">
      <GameHeading as="span" variant="eyebrow" className="truncate whitespace-nowrap frame-max-sm:text-(length:--g-text-2xs) frame-max-sm:tracking-normal">
        {label}
      </GameHeading>
      <span className="truncate font-(family-name:--g-font-heading) text-(length:--g-text-base) font-bold tabular-nums leading-none text-(--g-fg) frame-sm:text-(length:--g-text-lg)">
        {value}
      </span>
    </div>
  );
}

/** Static picture of a limbo round: the orb with the rolled multiplier over the target gauge. */
export function LimboFairFrame({ snapshot }: FairFrameProps<LimboFairResult>) {
  const { rolled, target } = snapshot.result;
  const won = rolled >= target;
  const text = fmtMult(rolled);
  const fontSize = text.length <= 5 ? 21 : text.length === 6 ? 18 : text.length === 7 ? 15.5 : 13;
  const pos = (m: number) =>
    Math.max(0, Math.min(100, (Math.log(Math.max(1, m)) / Math.log(MAX_TARGET)) * 100));
  const targetPos = pos(target);
  const rolledPos = pos(rolled);

  return (
    <div className="flex w-full max-w-[460px] flex-col items-center">
      <div className="w-full [&>div]:sm:w-[min(200px,100%)]">
        <LimboOrb tone={won ? 'win' : 'loss'}>
          <GameHeading
            as="span"
            variant="stage-value"
            className={cn('whitespace-nowrap leading-none', won ? 'text-(--g-success)' : 'text-(--g-danger)')}
            style={{ fontSize: `${fontSize}cqw` }}
          >
            {text}
          </GameHeading>
        </LimboOrb>
      </div>

      <GameParagraph variant="hint" className="mt-2">
        {won ? `Cleared ${target.toFixed(2)}x` : `Below ${target.toFixed(2)}x`}
      </GameParagraph>

      {/* an inline-size container: 100cqw = the rail's length (used by the marker label) */}
      <div className="@container relative mt-8 w-full px-3 pb-5">
        <div className="g-limbo-rail relative h-5 rounded-full bg-(--g-input)">
          <div className="absolute inset-[3px] overflow-hidden rounded-full">
            <div className="g-limbo-zone absolute inset-y-0 left-0" style={{ width: `${targetPos}%`, ['--zone' as string]: 'var(--g-danger)' }} />
            <div className="g-limbo-zone absolute inset-y-0 right-0" style={{ width: `${100 - targetPos}%`, ['--zone' as string]: 'var(--g-success)' }} />
          </div>
        </div>

        <div
          className="absolute top-2.5 -translate-x-1/2 -translate-y-1/2"
          style={{ left: `calc(12px + (100% - 24px) * ${targetPos / 100})` }}
        >
          <GameAsset
            slot="limbo-handle"
            data={{ pct: targetPos }}
            className="h-9 w-5"
            fallback={
              <Tile3D
                as="div"
                tone="neutral"
                lift={4}
                radius={8}
                className="g-limbo-handle grid h-9 w-5 place-items-center"
                style={{ ['--tile' as string]: 'var(--g-lh-base)' }}
              >
                <span className="flex gap-0.5">
                  <i className="g-limbo-grip h-3.5 w-px" />
                  <i className="g-limbo-grip h-3.5 w-px" />
                </span>
              </Tile3D>
            }
          />
        </div>

        {/* rolled marker, drawn as in the game: a silver ball centred on the rail,
            its label kept inside the gauge near 1x / 1000x */}
        <div
          className="absolute top-2.5 flex size-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
          style={{ left: `calc(12px + (100% - 24px) * ${rolledPos / 100})` }}
        >
          <GameAsset
            slot="limbo-marker"
            data={{ color: MARKER_COLOR }}
            className="size-5"
            fallback={
              <>
                <Orb3D size={20} style={{ ['--orb' as string]: MARKER_COLOR }} />
                <div className="g-deco">
                  <GroundShadow />
                </div>
              </>
            }
          />
          <span
            className="absolute bottom-full left-1/2 mb-2 whitespace-nowrap rounded-[6px] bg-(--g-fg) px-2 py-0.5 text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-bold tabular-nums text-(--g-bg)"
            style={{
              translate: `clamp(calc(-12px - 100cqw * ${rolledPos / 100}), -50%, calc(12px + 100cqw * ${1 - rolledPos / 100} - 100%))`,
            }}
          >
            {text}
          </span>
        </div>

        <div className="mt-4 flex justify-between text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold tabular-nums text-(--g-muted)">
          <span>1x</span>
          <span>10x</span>
          <span>100x</span>
          <span>1000x</span>
        </div>
      </div>

      <div className="flex w-full gap-2">
        <Readout label="Target" value={fmtMult(target)} />
        <Readout label="Win chance" value={`${(winChance(target) * 100).toFixed(2)}%`} />
        <Readout label="Rolled" value={text} />
      </div>
    </div>
  );
}
