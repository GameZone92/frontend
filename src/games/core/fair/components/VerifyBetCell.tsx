import { useState } from 'react';

import { cn } from '../../lib/cn';
import { GameButton } from '../../ui/GameButton';
import { ShieldCheckIcon } from '../../ui/icons';
import { useFairRoundStore } from '../roundStore';
import type { FairRoundSnapshot } from '../types';
import { ProvablyFairModal } from './ProvablyFairModal';

export interface VerifyBetCellProps {
  snapshot: FairRoundSnapshot;
  className?: string;
}

/** The "Verify" button in the "Fairness" column; opens the bet details dialog (which shows the bet id). */
export function VerifyBetCell({ snapshot, className }: VerifyBetCellProps) {
  const [open, setOpen] = useState(false);
  // Prefer the stored snapshot (it has the full layout and the seeds).
  const stored = useFairRoundStore((s) => s.rounds[snapshot.id]);
  const current = stored ?? snapshot;

  return (
    <>
      <GameButton
        variant="plain"
        size="none"
        title="Verify this bet"
        onClick={() => setOpen(true)}
        className={cn(
          'inline-flex h-7 items-center gap-1.5 rounded-[6px] px-2 text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-bold tabular-nums text-(--g-violet) ',
          className,
        )}
      >
        <ShieldCheckIcon className="size-3.5" />
        Verify
      </GameButton>
      {open ? <ProvablyFairModal snapshot={current} open onClose={() => setOpen(false)} /> : null}
    </>
  );
}
