import {
  BetAmountField,
  GameButton,
  PlayButton,
  GameInput,
  FormNote,
  useGameAuthed,
  useGameBalance,
  formatMoney,
} from '../../core';
import { useInOutStore } from '../store/inOutStore';
import { IN_OUT_MULTIPLIERS } from '../utils/inOut';

const QUICK_AMOUNTS = [5, 10, 50, 100] as const;

export function InOutControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();

  const chipValue = useInOutStore((s) => s.chipValue);
  const setChipValue = useInOutStore((s) => s.setChipValue);
  const stakes = useInOutStore((s) => s.stakes);
  const selectSide = useInOutStore((s) => s.selectSide);
  const totalStake = useInOutStore((s) => s.totalStake);
  const status = useInOutStore((s) => s.status);
  const clearBets = useInOutStore((s) => s.clearBets);
  const doubleBets = useInOutStore((s) => s.doubleBets);
  const undoBet = useInOutStore((s) => s.undoBet);
  const deal = useInOutStore((s) => s.deal);
  const error = useInOutStore((s) => s.error);

  const isDealing = status === 'dealing';
  const isSettled = status === 'settled';
  const winningSide = useInOutStore((s) => s.winningSide);
  const hasBets = totalStake > 0;
  const canDeal = !isDealing && hasBets;

  const inBet = stakes.in ?? 0;
  const outBet = stakes.out ?? 0;
  const isInSelected = inBet > 0;
  const isOutSelected = outBet > 0;

  const inControlState: 'idle' | 'selected' | 'win' | 'loss' = (() => {
    if (isSettled && winningSide) {
      if (winningSide === 'in') return 'win';
      if (inBet > 0) return 'loss';
      return 'idle';
    }
    if (inBet > 0) return 'selected';
    return 'idle';
  })();

  const outControlState: 'idle' | 'selected' | 'win' | 'loss' = (() => {
    if (isSettled && winningSide) {
      if (winningSide === 'out') return 'win';
      if (outBet > 0) return 'loss';
      return 'idle';
    }
    if (outBet > 0) return 'selected';
    return 'idle';
  })();

  return (
    <div className="flex flex-col gap-3">
      {/* Bet Amount Selector */}
      <BetAmountField
        label="Bet amount"
        value={chipValue}
        onChange={setChipValue}
        balance={balance}
        disabled={isDealing}
        quickAmounts={QUICK_AMOUNTS}
      />

      {/* Side Selector Buttons: IN vs OUT */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
          <span>Select Side</span>
          <span className="text-[10px] text-slate-500">
            {isInSelected
              ? `IN Selected (${IN_OUT_MULTIPLIERS.in}×)`
              : isOutSelected
              ? `OUT Selected (${IN_OUT_MULTIPLIERS.out}×)`
              : 'Click to select'}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {/* IN Button */}
          <button
            type="button"
            disabled={isDealing}
            onClick={() => selectSide('in')}
            className={`group relative flex h-[62px] min-h-[62px] flex-col items-center justify-center rounded-xl border p-2 transition-colors duration-150 select-none ${
              inControlState === 'win'
                ? 'border-emerald-500 bg-(--g-surface-3) text-white'
                : inControlState === 'loss'
                ? 'border-rose-500/80 bg-(--g-surface-3) text-white'
                : inControlState === 'selected'
                ? 'border-amber-400 bg-(--g-surface-3) text-white'
                : 'border-(--g-border) bg-(--g-surface-3) text-slate-400 hover:bg-(--g-surface-2) hover:border-slate-700'
            } disabled:cursor-not-allowed disabled:opacity-50`}
          >
            <div className="flex items-center gap-1.5">
              <span
                className={`size-2 rounded-full transition-colors ${
                  inControlState === 'win'
                    ? 'bg-emerald-400'
                    : inControlState === 'loss'
                    ? 'bg-rose-400'
                    : inControlState === 'selected'
                    ? 'bg-amber-400'
                    : 'bg-slate-600'
                }`}
              />
              <span
                className={`text-sm font-extrabold ${
                  inControlState !== 'idle' ? 'text-white' : 'text-slate-400'
                }`}
              >
                IN
              </span>
              <span
                className={`text-xs font-bold ${
                  inControlState === 'win'
                    ? 'text-emerald-400'
                    : inControlState === 'loss'
                    ? 'text-rose-400'
                    : inControlState === 'selected'
                    ? 'text-amber-400'
                    : 'text-slate-500'
                }`}
              >
                {IN_OUT_MULTIPLIERS.in}×
              </span>
            </div>
            <div className="mt-1 flex h-5 w-full items-center justify-center">
              {isInSelected ? (
                <span
                  className={`rounded px-2 py-0.5 text-[11px] font-extrabold border ${
                    inControlState === 'win'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                      : inControlState === 'loss'
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 line-through'
                      : 'bg-amber-500/20 text-amber-300 border-amber-400/40'
                  }`}
                >
                  ${formatMoney(inBet)}
                </span>
              ) : (
                <span className="text-[10px] text-slate-500 group-hover:text-slate-400">
                  Inside
                </span>
              )}
            </div>
          </button>

          {/* OUT Button */}
          <button
            type="button"
            disabled={isDealing}
            onClick={() => selectSide('out')}
            className={`group relative flex h-[62px] min-h-[62px] flex-col items-center justify-center rounded-xl border p-2 transition-colors duration-150 select-none ${
              outControlState === 'win'
                ? 'border-emerald-500 bg-(--g-surface-3) text-white'
                : outControlState === 'loss'
                ? 'border-rose-500/80 bg-(--g-surface-3) text-white'
                : outControlState === 'selected'
                ? 'border-amber-400 bg-(--g-surface-3) text-white'
                : 'border-(--g-border) bg-(--g-surface-3) text-slate-400 hover:bg-(--g-surface-2) hover:border-slate-700'
            } disabled:cursor-not-allowed disabled:opacity-50`}
          >
            <div className="flex items-center gap-1.5">
              <span
                className={`size-2 rounded-full transition-colors ${
                  outControlState === 'win'
                    ? 'bg-emerald-400'
                    : outControlState === 'loss'
                    ? 'bg-rose-400'
                    : outControlState === 'selected'
                    ? 'bg-amber-400'
                    : 'bg-slate-600'
                }`}
              />
              <span
                className={`text-sm font-extrabold ${
                  outControlState !== 'idle' ? 'text-white' : 'text-slate-400'
                }`}
              >
                OUT
              </span>
              <span
                className={`text-xs font-bold ${
                  outControlState === 'win'
                    ? 'text-emerald-400'
                    : outControlState === 'loss'
                    ? 'text-rose-400'
                    : outControlState === 'selected'
                    ? 'text-amber-400'
                    : 'text-slate-500'
                }`}
              >
                {IN_OUT_MULTIPLIERS.out}×
              </span>
            </div>
            <div className="mt-1 flex h-5 w-full items-center justify-center">
              {isOutSelected ? (
                <span
                  className={`rounded px-2 py-0.5 text-[11px] font-extrabold border ${
                    outControlState === 'win'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                      : outControlState === 'loss'
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 line-through'
                      : 'bg-amber-500/20 text-amber-300 border-amber-400/40'
                  }`}
                >
                  ${formatMoney(outBet)}
                </span>
              ) : (
                <span className="text-[10px] text-slate-500 group-hover:text-slate-400">
                  Outside
                </span>
              )}
            </div>
          </button>
        </div>
      </div>

      {/* Total Stake Display */}
      <GameInput
        variant="readonly"
        label="Total Stake"
        readOnly
        tabIndex={-1}
        value={formatMoney(totalStake)}
        prefix={<span className="font-bold text-(--g-success)">$</span>}
      />

      {/* Deal Action Button */}
      <PlayButton
        isAuthed={isAuthed}
        canPlay={canDeal}
        busy={isDealing}
        onPlay={deal}
        label={hasBets ? `Deal · $${formatMoney(totalStake)}` : 'Select IN or OUT to Deal'}
        busyLabel="Dealing Cards…"
      />

      {/* Table Utility Controls */}
      <div className="grid grid-cols-3 gap-2">
        <GameButton
          variant="secondary"
          size="md"
          disabled={(!hasBets && !isSettled) || isDealing}
          onClick={clearBets}
        >
          Clear
        </GameButton>

        <GameButton
          variant="secondary"
          size="md"
          disabled={!hasBets || isDealing}
          onClick={doubleBets}
        >
          2× Double
        </GameButton>

        <GameButton
          variant="secondary"
          size="md"
          disabled={!hasBets || isDealing}
          onClick={undoBet}
        >
          Undo
        </GameButton>
      </div>

      {/* Error Note */}
      <FormNote error={error} />
    </div>
  );
}
