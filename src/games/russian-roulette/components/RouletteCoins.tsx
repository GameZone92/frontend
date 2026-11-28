import { GameAsset, cn } from '../../core';
import { CoinsFallback } from '../art/fallbacks';
import { ROULETTE_ART } from '../art/manifest';
import { useRouletteArt } from '../art/RouletteArt';

/** Coin pile on the table: one frame of the coins sprite sheet (or the drawn pile). */
export function RouletteCoins({ frame, className }: { frame: number; className?: string }) {
  const art = useRouletteArt('coins');
  const { slot, frames = 1 } = ROULETTE_ART.coins;
  const f = Math.max(0, Math.min(frames - 1, frame));

  if (art.kind === 'custom') {
    return <GameAsset slot={slot} data={{ frame: f, frames }} className={cn('h-full w-full', className)} fallback={<CoinsFallback frame={f} />} />;
  }
  if (art.kind === 'none') return <CoinsFallback frame={f} />;
  return (
    <div className={cn('h-full w-full overflow-hidden', className)}>
      <img
        src={art.src}
        alt=""
        aria-hidden
        draggable={false}
        data-g-asset={slot}
        onError={art.onError}
        className="pointer-events-none block h-full max-w-none select-none"
        style={{ width: `${frames * 100}%`, transform: `translateX(${(-f * 100) / frames}%)` }}
      />
    </div>
  );
}
