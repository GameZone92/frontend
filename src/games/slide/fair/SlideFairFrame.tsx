import { GameHeading, GameParagraph, cn, type FairFrameProps } from '../../core';
import type { SlideFairResult } from './index';
import { formatMult, getMultiplierTier } from '../utils/slide';
import { SlideCard } from '../components/SlideCard';

export function SlideFairFrame({ snapshot }: FairFrameProps<SlideFairResult>) {
  const { rolled, target } = snapshot.result;
  const won = rolled >= target;
  const tier = getMultiplierTier(rolled);

  return (
    <div className="flex w-full max-w-[420px] flex-col items-center gap-4 py-2">
      <div className="flex flex-col items-center">
        <SlideCard
          card={{
            id: 'fair-card',
            multiplier: rolled,
            tier,
          }}
          isCenter
          isWinner={won}
        />
      </div>

      <div className="flex flex-col items-center gap-1 text-center">
        <GameHeading
          as="span"
          variant="stage-value"
          className={cn('text-2xl font-black tabular-nums', won ? 'text-(--g-success)' : 'text-slate-400')}
        >
          {formatMult(rolled)}
        </GameHeading>
        <GameParagraph variant="hint">
          {won
            ? `Target ${formatMult(target)} Hit — Win!`
            : `Target ${formatMult(target)} Missed`}
        </GameParagraph>
      </div>

      <div className="grid w-full grid-cols-2 gap-2 text-xs">
        <div className="rounded-lg border border-white/5 bg-[#1a2c38] p-2.5 text-center">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Target</div>
          <div className="mt-0.5 font-bold tabular-nums text-white">{formatMult(target)}</div>
        </div>
        <div className="rounded-lg border border-white/5 bg-[#1a2c38] p-2.5 text-center">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Outcome</div>
          <div
            className={cn(
              'mt-0.5 font-bold tabular-nums',
              won ? 'text-(--g-success)' : 'text-slate-400',
            )}
          >
            {formatMult(rolled)}
          </div>
        </div>
      </div>
    </div>
  );
}
