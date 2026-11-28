import { GameParagraph, cn, formatMoney, type FairFrameProps } from '../../core';
import { SymbolDieIcon } from '../components/FishPrawnCrabDie';
import { BetGlyph } from '../components/SymbolIcon';
import { betLabel, betMultiplier, diceLabel, stakedBets } from '../utils/fishPrawnCrab';
import type { FishPrawnCrabFairResult } from './index';

/** Static picture of a fish prawn crab round: the three dice and the stakes placed. */
export function FishPrawnCrabFairFrame({ snapshot }: FairFrameProps<FishPrawnCrabFairResult>) {
  const result = snapshot.result;
  const staked = stakedBets(result.bets);

  return (
    <div className="flex w-full max-w-130 flex-col items-center gap-4">
      <div className="flex items-center justify-center gap-3">
        {result.dice.map((d, i) => (
          <div key={i} className="rounded-[18%] shadow-[0_6px_14px_-6px_oklch(0_0_0/0.6)]">
            <SymbolDieIcon symbol={d} size={64} />
          </div>
        ))}
      </div>
      <GameParagraph variant="hint">{diceLabel(result.dice)}</GameParagraph>
      {staked.length > 0 ? (
        <ul className="grid w-full gap-1.5">
          {staked.map(({ bet, stake }) => {
            const mult = betMultiplier(bet, result.dice);
            return (
              <li
                key={bet.key}
                className="flex items-center justify-between gap-3 rounded-(--g-radius) bg-(--g-surface-2) px-3 py-2 text-(length:--g-text-xs) font-semibold"
              >
                <span className="flex min-w-0 items-center gap-2 text-(--g-fg)">
                  <BetGlyph bet={bet} />
                  <span className="truncate">{betLabel(bet)}</span>
                </span>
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
