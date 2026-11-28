import {
  GameHeading,
  GameParagraph,
  cn,
  formatMultiplier,
  type FairFrameProps,
} from '../../core';
import { JadeStone } from '../components/JadeStone';
import { gemOf } from '../utils/jade';
import type { JadeFairResult } from './index';
// The verifier can open before the game has loaded its styles.
import '../skin.css';

/** Static picture of a jade round: the gem its (last) stone revealed. */
export function JadeFairFrame({ snapshot }: FairFrameProps<JadeFairResult>) {
  const { gem, batchCount, multiplier } = snapshot.result;
  const found = gemOf(gem);

  return (
    <div className="flex w-full max-w-105 flex-col items-center gap-3">
      <GameHeading
        as="span"
        variant="result"
        className={cn(
          'tabular-nums',
          multiplier > 0 ? 'text-(--g-success)' : 'text-(--g-danger)',
        )}
      >
        {formatMultiplier(multiplier)}
      </GameHeading>
      <GameParagraph variant="hint">
        {found.name}
        {batchCount > 1 ? ` · last of ${batchCount} stones` : ''}
      </GameParagraph>
      <JadeStone status="revealed" gem={found} />
    </div>
  );
}
