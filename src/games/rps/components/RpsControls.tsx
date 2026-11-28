import {
  BetAmountField,
  FormNote,
  PlayButton,
  formatMoney,
  formatMultiplier,
  useGameAuthed,
  useGameBalance,
} from '../../core';
import { useRpsStore } from '../store/rpsStore';

export function RpsControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();
  const status = useRpsStore((s) => s.status);
  const betInput = useRpsStore((s) => s.betInput);
  const setBetInput = useRpsStore((s) => s.setBetInput);
  const start = useRpsStore((s) => s.start);
  const cashOut = useRpsStore((s) => s.cashOut);
  const multiplier = useRpsStore((s) => s.multiplier);
  const wins = useRpsStore((s) => s.wins);
  const bet = useRpsStore((s) => s.bet);
  const error = useRpsStore((s) => s.error);
  const isSubmitting = useRpsStore((s) => s.isSubmitting);
  const isHydrating = useRpsStore((s) => s.isHydrating);

  const isLive = status !== 'idle';
  const isRevealing = status === 'revealing';
  const isBusy = isRevealing || isSubmitting || isHydrating;
  const canStart = !isLive && !isBusy && betInput > 0 && betInput <= balance;
  const canCashOut = status === 'playing' && wins > 0 && !isBusy;
  const busyLabel = isRevealing ? 'Revealing…' : isHydrating ? 'Loading…' : 'Placing…';

  return (
    <>
      <BetAmountField
        value={betInput}
        onChange={setBetInput}
        balance={balance}
        disabled={isLive}
      />

      {isLive && wins > 0 ? (
        <PlayButton
          variant="cashout"
          isAuthed={isAuthed}
          canPlay={canCashOut}
          busy={isBusy}
          onPlay={() => void cashOut()}
          label={`Cash out · $${formatMoney(bet * multiplier)} · ${formatMultiplier(multiplier)}`}
          busyLabel={isRevealing ? busyLabel : 'Cashing out…'}
        />
      ) : (
        <PlayButton
          isAuthed={isAuthed}
          canPlay={canStart}
          busy={isBusy}
          onPlay={() => void start()}
          label={isLive ? 'Pick a Hand' : `Bet $${formatMoney(betInput)}`}
          busyLabel={busyLabel}
        />
      )}

      <FormNote
        insufficient={isAuthed && !isLive && betInput > balance}
        error={error}
      />
    </>
  );
}
