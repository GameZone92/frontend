import { BetAmountField, FormNote, GameParagraph, InfoIcon, useGameBalance } from '../../core';
import { useFishPrawnCrabStore } from '../store/fishPrawnCrabStore';

const QUICK_AMOUNTS = [10, 100, 1000, 10000];

/** Under the stage: the amount each click on the board stakes. */
export function FishPrawnCrabControls() {
  const balance = useGameBalance();
  const amount = useFishPrawnCrabStore((s) => s.amount);
  const setAmount = useFishPrawnCrabStore((s) => s.setAmount);
  const error = useFishPrawnCrabStore((s) => s.error);

  return (
    <aside className="g-tex-surface flex min-w-0 flex-col border-t border-(--g-border) bg-(--g-surface)">
      <div className="flex flex-col gap-3 p-3 frame-sm:px-4">
        <BetAmountField
          label={
            <span className="flex items-center gap-1.5">
              Amount
              <span title="Staked on a spot each time you click it" className="text-(--g-accent) [&_svg]:size-3.5">
                <InfoIcon />
              </span>
            </span>
          }
          value={amount}
          onChange={setAmount}
          balance={balance}
          quickAmounts={QUICK_AMOUNTS}
        />
        <FormNote error={error} />
        <GameParagraph variant="caption" className="text-center">
          <span className="pointer-coarse:hidden">Click a spot to add the amount, click its chip to take it off, right-click to clear it.</span>
          <span className="hidden pointer-coarse:inline">Tap a spot to add the amount, tap its chip to take it off.</span>
        </GameParagraph>
      </div>
    </aside>
  );
}
