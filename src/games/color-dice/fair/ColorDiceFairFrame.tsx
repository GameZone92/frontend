import { GameParagraph, cn, formatMoney, type FairFrameProps } from '../../core';
import { ColorDieIcon } from '../components/ColorDiceDie';
import { BoltIcon, ColorTile } from '../components/ColorFace';
import { COLORS, COLOR_LABEL, colorMultiplier, diceLabel } from '../utils/colorDice';
import { SPARK } from '../utils/colorStyle';
import type { ColorDiceFairResult } from './index';

/** Static picture of a color dice round: the three dice, the spark and the stakes placed. */
export function ColorDiceFairFrame({ snapshot }: FairFrameProps<ColorDiceFairResult>) {
  const result = snapshot.result;
  const staked = COLORS.filter((c) => (result.bets[c] ?? 0) > 0);

  return (
    <div className="flex w-full max-w-130 flex-col items-center gap-4">
      <div className="flex items-center justify-center gap-3">
        {result.dice.map((d, i) => (
          <div key={i} className="rounded-[18%] shadow-[0_6px_14px_-6px_oklch(0_0_0/0.6)]">
            <ColorDieIcon color={d} size={64} />
          </div>
        ))}
      </div>
      <GameParagraph variant="hint">
        <span className="inline-flex flex-wrap items-center justify-center gap-1.5">
          {diceLabel(result.dice)} ·
          {result.spark ? (
            <>
              <span style={{ color: SPARK }}>
                <BoltIcon className="size-3.5" />
              </span>
              Spark on {COLOR_LABEL[result.spark.color]}, {result.spark.multiplier}× per die
            </>
          ) : (
            ' no spark'
          )}
        </span>
      </GameParagraph>
      {staked.length > 0 ? (
        <ul className="grid w-full gap-1.5">
          {staked.map((c) => {
            const stake = result.bets[c];
            const mult = colorMultiplier(c, result);
            return (
              <li
                key={c}
                className="flex items-center justify-between rounded-(--g-radius) bg-(--g-surface-2) px-3 py-2 text-(length:--g-text-xs) font-semibold"
              >
                <span className="flex items-center gap-2 text-(--g-fg)">
                  <ColorTile color={c} />
                  {COLOR_LABEL[c]}
                </span>
                <span className={cn('tabular-nums', mult > 1 ? 'text-(--g-success)' : 'text-(--g-muted)')}>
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
