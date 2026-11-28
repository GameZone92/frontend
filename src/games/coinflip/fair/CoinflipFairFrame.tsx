import { Coin3D, GameParagraph, GameTag, cn, type FairFrameProps } from '../../core';
import { CoinFace } from '../components/CoinflipStage';
import type { CoinSide } from '../types';
import { multiplierFor, sideLabel } from '../utils/coinflip';
import type { CoinflipFairResult } from './index';

/** Letter printed on the small streak coins (the full face art does not fit at this size). */
function MiniLetter({ side }: { side: CoinSide }) {
  return (
    <span className="absolute inset-0 grid place-items-center text-(length:--g-text-xs) font-bold text-(--g-gold-fg)">
      {side === 'heads' ? 'H' : 'T'}
    </span>
  );
}

/** Static picture of a coin flip streak: the landed coin, then every flip in order. */
export function CoinflipFairFrame({ snapshot }: FairFrameProps<CoinflipFairResult>) {
  const { flips } = snapshot.result;
  const last = flips[flips.length - 1];
  const wins = flips.filter((f) => f.pick === f.result).length;
  const busted = last != null && last.pick !== last.result;
  const known = flips.length > 0;

  return (
    <div className="flex w-full max-w-[460px] flex-col items-center gap-4">
      <div className="flex flex-col items-center gap-2">
        <Coin3D
          size={120}
          thickness={12}
          tone="gold"
          rotateX={last?.result === 'tails' ? 180 : 0}
          front={<CoinFace side="heads" tint={known ? (busted ? 'loss' : 'win') : null} size={120} />}
          back={<CoinFace side="tails" tint={known ? (busted ? 'loss' : 'win') : null} size={120} />}
        />
        {known ? (
          <GameTag variant="result" tone={busted ? 'loss' : 'win'}>
            {busted ? `Busted on ${sideLabel(last.result)}` : `Cashed out after ${wins} win${wins === 1 ? '' : 's'}`}
          </GameTag>
        ) : null}
      </div>

      {known ? (
        <div className="flex max-w-full flex-wrap items-start justify-center gap-2">
          {flips.map((f, i) => {
            const won = f.pick === f.result;
            return (
              <div
                key={i}
                className={cn(
                  'flex w-[76px] flex-col items-center gap-1 rounded-(--g-radius) border px-1 py-2',
                  won ? 'border-(--g-success)/40 bg-(--g-success)/10' : 'border-(--g-danger)/40 bg-(--g-danger)/10',
                )}
              >
                <Coin3D
                  size={30}
                  thickness={4}
                  tone="gold"
                  rotateX={f.result === 'tails' ? 180 : 0}
                  front={<MiniLetter side="heads" />}
                  back={<MiniLetter side="tails" />}
                />
                <span className={cn('whitespace-nowrap text-(length:--g-text-2xs) font-bold uppercase', won ? 'text-(--g-success)' : 'text-(--g-danger)')}>
                  {sideLabel(f.pick)[0]} → {sideLabel(f.result)[0]} · {won ? 'win' : 'miss'}
                </span>
                <span className="whitespace-nowrap text-(length:--g-text-2xs) font-semibold tabular-nums text-(--g-muted)">
                  ×{multiplierFor(i + 1).toFixed(2)}
                </span>
              </div>
            );
          })}
        </div>
      ) : null}

      <GameParagraph variant="hint">
        {known
          ? `${wins} correct call${wins === 1 ? '' : 's'} in a row · called → landed`
          : `${snapshot.outcome === 'win' ? 'Cashed out' : 'Busted'} · flips not recorded`}
      </GameParagraph>
    </div>
  );
}
