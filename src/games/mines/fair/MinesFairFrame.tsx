import { cn, formatMultiplier, type FairFrameProps } from '../../core';
import '../skin.css';
import { MinesTile, type TileVisual } from '../components/MinesTile';
import { GRID_SIZE } from '../utils/mines';
import type { MinesFairResult } from './index';

function Readout({ label, value, tone }: { label: string; value: string; tone?: 'danger' }) {
  return (
    <div className="flex flex-1 flex-col items-center gap-0.5">
      <span className="text-(length:--g-text-2xs) font-bold uppercase tracking-[0.06em] text-(--g-muted)">
        {label}
      </span>
      <span
        className={cn(
          'text-(length:--g-text-base) [line-height:var(--tw-leading,var(--g-lh-base))] font-bold tabular-nums',
          tone === 'danger' ? 'text-[color:var(--g-mines-danger,var(--g-danger))]' : 'text-(--g-fg)',
        )}
      >
        {value}
      </span>
    </div>
  );
}

const noop = () => undefined;

/** Static picture of a mines round: the 5x5 board with every mine shown. */
export function MinesFairFrame({ snapshot }: FairFrameProps<MinesFairResult>) {
  const { mineCount, mines, revealed, detonatedAt } = snapshot.result;
  const minesSet = new Set(mines);
  const revealedSet = new Set(revealed);
  const known = snapshot.complete && mines.length > 0;

  const visualFor = (i: number): TileVisual => {
    if (!known) return revealedSet.has(i) ? 'safe' : 'hidden';
    if (i === detonatedAt) return 'mine-detonated';
    if (minesSet.has(i)) return 'mine-revealed';
    if (revealedSet.has(i)) return 'safe';
    return 'safe-faded';
  };

  return (
    <div className="flex w-full max-w-[340px] flex-col items-center gap-3">
      <div className="g-mines-tray w-full p-2.5 frame-sm:p-3">
        <div className="grid grid-cols-5 gap-2">
          {Array.from({ length: GRID_SIZE }).map((_, i) => (
            <MinesTile key={i} index={i} visual={visualFor(i)} disabled onClick={noop} />
          ))}
        </div>
      </div>
      <div className="g-glass g-mines-strip flex w-full items-stretch justify-between rounded-(--g-radius-lg) px-4 py-2">
        <Readout label="Gems" value={`${revealed.length}/${GRID_SIZE - mineCount}`} />
        <span aria-hidden className="mx-3 w-px self-stretch bg-(--g-fg)/10" />
        <Readout label="Multiplier" value={formatMultiplier(snapshot.multiplier)} />
        <span aria-hidden className="mx-3 w-px self-stretch bg-(--g-fg)/10" />
        <Readout label="Mines" value={String(mineCount)} tone="danger" />
      </div>
    </div>
  );
}
