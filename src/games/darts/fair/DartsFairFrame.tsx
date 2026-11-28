import { GameHeading, GameParagraph, cn, formatMultiplier, type FairFrameProps } from '../../core';
import { DartMarker, Dartboard } from '../components/Dartboard';
import { boardPercent } from '../utils/board';
import { ringLabel } from '../utils/darts';
import type { DartsFairResult } from './index';

/** Static picture of a darts round: the board with the dart where it landed. */
export function DartsFairFrame({ snapshot }: FairFrameProps<DartsFairResult>) {
  const { risk, x, y, ring, multiplier } = snapshot.result;

  return (
    <div className="flex w-full max-w-[420px] flex-col items-center gap-3">
      <GameHeading
        as="span"
        variant="result"
        className={cn('tabular-nums', multiplier >= 1 ? 'text-(--g-success)' : 'text-(--g-danger)')}
      >
        {formatMultiplier(multiplier)}
      </GameHeading>
      <GameParagraph variant="hint">
        {ringLabel(risk, ring)} · {risk} difficulty
      </GameParagraph>

      <div className="relative mx-auto aspect-square w-full max-w-[280px]">
        <Dartboard risk={risk} className="size-full" />
        <div className="absolute w-[9%] -translate-x-1/2 -translate-y-1/2" style={boardPercent(x, y)}>
          <DartMarker className="block size-full" />
        </div>
      </div>
    </div>
  );
}
