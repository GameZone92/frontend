import { useState } from 'react';
import {
  BetAmountField,
  FormNote,
  GameButton,
  PlayButton,
  ProfitOnWinField,
  formatMoney,
  formatMultiplier,
  useGameAuthed,
  useGameBalance,
} from '../../core';
import { OptionsList, type OptionsListOption } from '@shared/components/ui/OptionsList';
import { useMolesStore } from '../store/molesStore';
import { MAX_HITS, MAX_MOLES, MIN_MOLES, multiplierForStep } from '../utils/moles';

const MOLE_OPTIONS: OptionsListOption[] = Array.from(
  { length: MAX_MOLES - MIN_MOLES + 1 },
  (_, index) => {
    const value = String(index + MIN_MOLES);
    return { value, label: value };
  },
);

export function MolesControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();
  const betInput = useMolesStore((state) => state.betInput);
  const setBetInput = useMolesStore((state) => state.setBetInput);
  const moleCount = useMolesStore((state) => state.moleCount);
  const setMoleCount = useMolesStore((state) => state.setMoleCount);
  const status = useMolesStore((state) => state.status);
  const bet = useMolesStore((state) => state.bet);
  const streak = useMolesStore((state) => state.streak);
  const currentMultiplier = useMolesStore((state) => state.currentMultiplier);
  const isSubmitting = useMolesStore((state) => state.isSubmitting);
  const placeBet = useMolesStore((state) => state.placeBet);
  const cashOut = useMolesStore((state) => state.cashOut);
  const randomPick = useMolesStore((state) => state.randomPick);
  const error = useMolesStore((state) => state.error);
  const clearError = useMolesStore((state) => state.clearError);

  const [isMolesOpen, setIsMolesOpen] = useState(false);

  const isPlaying = status === 'playing';
  const canCashOut = isPlaying && streak > 0 && !isSubmitting;
  const nextMultiplier = multiplierForStep(moleCount, streak + 1);
  const displayMultiplier = streak > 0 ? currentMultiplier : nextMultiplier;
  const insufficient = isAuthed && betInput > balance;
  const canStart = !isPlaying && betInput > 0 && !insufficient && !isSubmitting;

  const currentPayout = streak > 0 ? Math.round(bet * currentMultiplier * 100) / 100 : 0;
  const currentProfit = isPlaying
    ? (streak > 0 ? Math.max(0, currentPayout - bet) : bet * Math.max(0, nextMultiplier - 1))
    : betInput * Math.max(0, nextMultiplier - 1);

  return (
    <>
      {error ? (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-(--g-radius) border border-(--g-danger)/40 bg-(--g-danger)/10 px-3 py-2 text-(length:--g-text-xs) font-semibold text-(--g-danger)"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={clearError}
            className="shrink-0 text-(length:--g-text-xs) font-bold text-(--g-danger)/80 transition-colors hover:text-(--g-danger)"
          >
            ×
          </button>
        </div>
      ) : null}

      {/* Bet Amount */}
      <BetAmountField
        value={betInput}
        onChange={setBetInput}
        balance={balance}
        disabled={isPlaying}
      />

      {/* Moles Count Dropdown (OptionsList) */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold text-(--g-muted)">
          <span>Moles</span>
          {/* <span className="font-mono text-emerald-400">
            {moleCount} {moleCount === 1 ? 'Mole' : 'Moles'}
          </span> */}
        </div>
        <OptionsList
          open={isMolesOpen}
          setOpen={setIsMolesOpen}
          label=""
          options={MOLE_OPTIONS}
          value={String(moleCount)}
          onChange={(val) => {
            if (!isPlaying) {
              setMoleCount(Number(val));
            }
          }}
          disabled={isPlaying}
          className="w-full"
        />
      </div>

      {/* Total Profit Field with Multiplier */}
      <ProfitOnWinField
        label={isPlaying && streak > 0 ? 'Current profit' : 'Profit on win'}
        profit={currentProfit}
        labelAside={formatMultiplier(displayMultiplier)}
      />

      {/* Primary Action Button: Cash Out or Bet */}
      {canCashOut ? (
        <PlayButton
          variant="cashout"
          isAuthed={isAuthed}
          canPlay={canCashOut}
          onPlay={() => void cashOut()}
          label={
            <span className="flex w-full items-center justify-between gap-2">
              <span>Cash Out</span>
              <span className="tabular-nums font-bold">
                ${formatMoney(currentPayout)} · {formatMultiplier(currentMultiplier)}
              </span>
            </span>
          }
        />
      ) : (
        <PlayButton
          isAuthed={isAuthed}
          canPlay={canStart}
          onPlay={() => void placeBet()}
          label={isPlaying ? 'Pick a hole' : `Bet · $${formatMoney(betInput)}`}
          busyLabel="Pick a hole"
        />
      )}

      {/* Random Pick Button (Active during play) */}
      <GameButton
        variant="action"
        size="lg"
        className="w-full font-semibold transition-all"
        disabled={!isPlaying || streak >= MAX_HITS || isSubmitting}
        onClick={randomPick}
      >
        Random Pick
      </GameButton>

      <FormNote insufficient={insufficient} />
    </>
  );
}
