import { GameParagraph, cn, formatMoney, type FairFrameProps } from '../../core';
import { DieFace } from '../components/DieFace';
import { betLabel, betMultiplier, diceLabel, rollLabel, stakedBets } from '../utils/sicbo';
import type { SicBoFairResult } from './index';
import '../components/sicbo.css';

/** Static picture of a Sic Bo round: the three dice and the stakes placed. */
export function SicBoFairFrame({ snapshot }: FairFrameProps<SicBoFairResult>) {
  const result = snapshot.result;
  const staked = stakedBets(result.bets);

  return (
    <div className="flex w-full max-w-130 flex-col items-center gap-4">
      <div className="flex items-center justify-center gap-3">
        {result.dice.map((d, i) => (
          <DieFace key={i} value={d} tone="ivory" size={64} className="drop-shadow-[0_6px_8px_oklch(0_0_0/0.5)]" />
        ))}
      </div>
      <GameParagraph variant="hint">
        {diceLabel(result.dice)} — {rollLabel(result.dice)}
      </GameParagraph>
      {staked.length > 0 ? (
        <ul className="grid w-full gap-1.5">
          {staked.map(({ bet, stake }) => {
            const mult = betMultiplier(bet, result.dice);
            return (
              <li
                key={bet.key}
                className="flex items-center justify-between gap-3 rounded-(--g-radius) bg-(--g-surface-2) px-3 py-2 text-(length:--g-text-xs) font-semibold"
              >
                <span className="truncate text-(--g-fg)">{betLabel(bet)}</span>
                <span className={cn('shrink-0 tabular-nums', mult > 0 ? 'text-(--g-success)' : 'text-(--g-muted)')}>
                  ${formatMoney(stake)} → ${formatMoney(stake * mult)}
                </span>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
