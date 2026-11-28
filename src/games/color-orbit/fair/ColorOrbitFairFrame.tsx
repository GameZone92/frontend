import { GameParagraph, cn, formatMoney, type FairFrameProps } from '../../core';
import { BeadDot, OrbitRing } from '../components/OrbitRing';
import { COLORS, COLOR_LABEL, MULTIPLIER } from '../utils/colorOrbit';
import type { ColorOrbitFairResult } from './index';

/** Static picture of a color orbit round: the ring with its bead at the pointer, and the stakes placed. */
export function ColorOrbitFairFrame({ snapshot }: FairFrameProps<ColorOrbitFairResult>) {
  const result = snapshot.result;
  const staked = COLORS.filter((c) => (result.bets[c] ?? 0) > 0);

  return (
    <div className="flex w-full max-w-130 flex-col items-center gap-4">
      <div className="relative aspect-square w-full max-w-60">
        <OrbitRing bead={result.bead} spinId={0} />
      </div>
      <GameParagraph variant="hint">
        <span className="inline-flex items-center justify-center gap-1.5">
          <BeadDot color={result.color} />
          {COLOR_LABEL[result.color]}, bead {result.bead + 1} · pays {MULTIPLIER[result.color]}×
        </span>
      </GameParagraph>
      {staked.length > 0 ? (
        <ul className="grid w-full gap-1.5">
          {staked.map((c) => {
            const stake = result.bets[c];
            const hit = c === result.color;
            return (
              <li
                key={c}
                className="flex items-center justify-between rounded-(--g-radius) bg-(--g-surface-2) px-3 py-2 text-(length:--g-text-xs) font-semibold"
              >
                <span className="flex items-center gap-2 text-(--g-fg)">
                  <BeadDot color={c} />
                  {COLOR_LABEL[c]}
                </span>
                <span className={cn('tabular-nums', hit ? 'text-(--g-success)' : 'text-(--g-muted)')}>
                  ${formatMoney(stake)} → ${formatMoney(hit ? stake * MULTIPLIER[c] : 0)}
                </span>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
