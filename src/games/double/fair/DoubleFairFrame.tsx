import { GameAsset, GameParagraph, Tile3D, cn, type FairFrameProps } from '../../core';
import { DoubleTile } from '../components/DoubleTile';
import { COLOR_TONE, tileColorStyle } from '../components/tileStyles';
import type { DoubleColor } from '../types';
import { PAYOUT_BY_COLOR, TILE_SEQUENCE, colorForNumber, colorLabel } from '../utils/double';
import type { DoubleFairResult } from './index';

const TILE = 56;
const GAP = 8;
const VISIBLE = 7;
const COLORS: DoubleColor[] = ['red', 'green', 'black'];

/**
 * Fades the track out at both ends. A mask rather than overlay gradients: the
 * tiles carry a z-index, so they would paint over an overlay.
 */
const TRACK_FADE = 'linear-gradient(90deg, transparent, #000 2.5rem, #000 calc(100% - 2.5rem), transparent)';

function Pointer({ flip = false, className }: { flip?: boolean; className?: string }) {
  return (
    <GameAsset
      slot="double-pointer"
      data={{ flip }}
      className={cn('h-2.5 w-3', flip && 'rotate-180', className)}
      fallback={
        <svg viewBox="0 0 12 10" className={cn('h-2.5 w-3 text-(--g-gold)', flip && 'rotate-180', className)} aria-hidden>
          <path d="M0 0h12L6 10z" fill="currentColor" />
        </svg>
      }
    />
  );
}

/** Static picture of a double round: the track stopped on the winning tile, and the colour picked. */
export function DoubleFairFrame({ snapshot }: FairFrameProps<DoubleFairResult>) {
  const { pickColor, rolledNumber } = snapshot.result;
  const rolledColor = colorForNumber(rolledNumber);
  const won = rolledColor === pickColor;
  const seqIdx = Math.max(0, TILE_SEQUENCE.indexOf(rolledNumber));
  const half = Math.floor(VISIBLE / 2);
  // The tiles around the winner, wrapping around the sequence.
  const window = Array.from({ length: VISIBLE }, (_, i) => {
    const idx = (seqIdx - half + i + TILE_SEQUENCE.length * 2) % TILE_SEQUENCE.length;
    return TILE_SEQUENCE[idx]!;
  });

  return (
    <div className="flex w-full max-w-[460px] flex-col items-center gap-4">
      <div
        className="relative flex w-full flex-col items-center gap-1.5 overflow-hidden py-1"
        style={{ maskImage: TRACK_FADE, WebkitMaskImage: TRACK_FADE }}
      >
        {/* the winning tile is lifted 8px and scaled 110%, so the top pointer sits higher to stay visible */}
        <Pointer className="mb-3.5" />
        <div className="flex items-center justify-center" style={{ gap: GAP }}>
          {window.map((num, i) => (
            <DoubleTile key={`${num}-${i}`} number={num} size={TILE} highlight={i === half} />
          ))}
        </div>
        <Pointer flip />
      </div>

      {/* "Picked" is a caption under the chip, so the chip only has to fit the colour and its payout */}
      <div className="grid w-full grid-cols-3 items-start gap-2">
        {COLORS.map((c) => {
          const picked = c === pickColor;
          const hit = c === rolledColor;
          return (
            <div key={c} className="flex min-w-0 flex-col items-center gap-1.5">
              <Tile3D
                as="div"
                tone={COLOR_TONE[c]}
                lift={4}
                radius={10}
                state={picked ? 'idle' : 'dim'}
                className={cn(
                  'flex h-11 w-full flex-wrap content-center items-center justify-center gap-x-1.5 px-1 text-(length:--g-text-sm) leading-tight font-bold',
                  hit && 'g-halo ring-2 ring-(--g-fg)/60',
                )}
                style={{
                  ...tileColorStyle(c),
                  ...(hit ? { ['--halo' as string]: 'color-mix(in oklab, var(--g-fg) 60%, transparent)' } : null),
                }}
              >
                <span className="relative">{colorLabel(c)}</span>
                <span className="relative text-(length:--g-text-xs) opacity-80">{PAYOUT_BY_COLOR[c]}x</span>
              </Tile3D>
              {picked ? (
                <span className="text-(length:--g-text-2xs) font-bold tracking-[0.06em] text-(--g-gold) uppercase">
                  Picked
                </span>
              ) : null}
            </div>
          );
        })}
      </div>

      <GameParagraph variant="hint">
        {colorLabel(rolledColor)} {rolledColor === 'green' ? '' : rolledNumber} landed · {won ? `${colorLabel(pickColor)} wins` : `${colorLabel(pickColor)} loses`}
      </GameParagraph>
    </div>
  );
}
