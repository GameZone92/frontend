import {
  GameParagraph,
  formatMultiplier,
  type FairFrameProps,
} from '../../core';
import { RpsCardFace, RpsMultiplierPill } from '../components/RpsCard';
import { countOutcomes, multiplierFor, winsAfterEach } from '../utils/rps';
import type { RpsFairResult } from './index';

/** Static picture of a run: every throw as a column, opponent above, player below. */
export function RpsFairFrame({ snapshot }: FairFrameProps<RpsFairResult>) {
  const { throws } = snapshot.result;
  const { wins } = countOutcomes(throws);
  const busted = throws[throws.length - 1]?.outcome === 'loss';

  if (throws.length === 0) {
    return (
      <GameParagraph variant="hint">
        {snapshot.outcome === 'win' ? 'Cashed out' : 'Busted'} · throws not
        recorded
      </GameParagraph>
    );
  }

  const winsAfter = winsAfterEach(throws);
  return (
    <div className="flex w-full max-w-[560px] flex-col items-center gap-4">
      <div className="flex max-w-full flex-wrap justify-center gap-3">
        {throws.map((t, i) => (
          <div key={i} className="flex flex-col items-center gap-3">
            <RpsCardFace
              move={t.opponent}
              side="opponent"
              outcome={t.outcome}
            />
            <RpsMultiplierPill
              state={t.outcome}
              label={
                t.outcome === 'loss'
                  ? formatMultiplier(0)
                  : formatMultiplier(multiplierFor(winsAfter[i] ?? 0))
              }
            />
            <RpsCardFace move={t.player} side="player" outcome={t.outcome} />
          </div>
        ))}
      </div>
      <GameParagraph variant="hint" className="text-center">
        {busted
          ? `Busted on throw ${throws.length} after ${wins} win${wins === 1 ? '' : 's'}`
          : `Cashed out after ${wins} win${wins === 1 ? '' : 's'}`}
      </GameParagraph>
    </div>
  );
}
