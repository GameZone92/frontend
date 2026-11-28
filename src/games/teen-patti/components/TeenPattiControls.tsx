import { BetAmountField, FormNote, InfoIcon, useGameBalance } from '../../core';
import { useTeenPattiStore } from '../store/teenPattiStore';

const QUICK_AMOUNTS = [10, 100, 1000, 10000];

/** Under the stage: the amount each click on the table stakes. */
export function TeenPattiControls() {
  const balance = useGameBalance();
  const amount = useTeenPattiStore((s) => s.amount);
  const setAmount = useTeenPattiStore((s) => s.setAmount);
  const error = useTeenPattiStore((s) => s.error);

  return (
    <aside className="g-tex-surface flex min-w-0 flex-col border-t border-(--g-border) bg-(--g-surface)">
      <div className="flex flex-col gap-3 p-3 frame-sm:px-4">
        <BetAmountField
          label={
            <span className="flex items-center gap-1.5">
              Amount
              <span title="Staked on a zone each time you click it" className="text-(--g-accent) [&_svg]:size-3.5">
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
      </div>
    </aside>
  );
}
