import {
  BetAmountField,
  FormNote,
  formatMoney,
  useGameAuthed,
  useGameBalance,
} from '../../core';
import { useParityStore } from '../store/parityStore';

export function ParityControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();

  const status = useParityStore((s) => s.status);
  const betInput = useParityStore((s) => s.betInput);
  const setBetInput = useParityStore((s) => s.setBetInput);
  const setSelectedChip = useParityStore((s) => s.setSelectedChip);
  const totalStake = useParityStore((s) => s.totalStake);
  const clearBets = useParityStore((s) => s.clearBets);
  const doubleBets = useParityStore((s) => s.doubleBets);
  const error = useParityStore((s) => s.error);

  const isBettingOpen = status === 'betting';
  const isLocked = status === 'locked' || status === 'revealing';
  const insufficient = isAuthed && betInput > balance;

  const handleAmountChange = (amount: number) => {
    setBetInput(amount);
    setSelectedChip(amount);
  };

  return (
    <div className="flex flex-col gap-3 p-3 frame-sm:p-4 bg-(--g-surface) border-t border-(--g-border)">
      {/* Bet Amount Field (comes with quick chips 5, 10, 50, 100 and 1/2, 2x) */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-(--g-muted)">
          <span>Amount</span>
          {totalStake > 0 && (
            <span className="text-white">
              Staked: <span className="font-mono font-bold text-amber-400">${formatMoney(totalStake)}</span>
            </span>
          )}
        </div>

        <BetAmountField
          value={betInput}
          onChange={handleAmountChange}
          balance={balance}
          disabled={isLocked}
        />
      </div>

      {/* Action Buttons: Double All & Clear Bets */}
      {totalStake > 0 && isBettingOpen && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={doubleBets}
            className="flex-1 rounded-[8px] border border-(--g-border) bg-(--g-surface-2) py-2 text-xs font-bold text-white hover:bg-white/10 active:scale-95 transition-all"
          >
            2× Double All
          </button>
          <button
            type="button"
            onClick={clearBets}
            className="flex-1 rounded-[8px] border border-rose-500/30 bg-rose-500/15 py-2 text-xs font-bold text-rose-400 hover:bg-rose-500/25 active:scale-95 transition-all"
          >
            Clear Bets
          </button>
        </div>
      )}

      <FormNote insufficient={insufficient} />

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/15 px-3 py-2 text-xs font-semibold text-red-400">
          {error}
        </div>
      )}
    </div>
  );
}
