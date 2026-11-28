import {
  BetAmountField,
  FormNote,
  PlayButton,
  formatMoney,
  formatMultiplier,
  useGameAuthed,
  useGameBalance,
} from '../../core';
import { useHiloStore } from '../store/hiloStore';

export function HiloControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();
  const status = useHiloStore((s) => s.status);
  const betInput = useHiloStore((s) => s.betInput);
  const setBetInput = useHiloStore((s) => s.setBetInput);
  const startGame = useHiloStore((s) => s.startGame);
  const cashOut = useHiloStore((s) => s.cashOut);
  const multiplier = useHiloStore((s) => s.multiplier);
  const steps = useHiloStore((s) => s.steps);
  const bet = useHiloStore((s) => s.bet);
  const isRequesting = useHiloStore((s) => s.isRequesting);
  const error = useHiloStore((s) => s.error);

  const isPlaying = status === 'playing';
  const isRolling = isRequesting;
  const canStart = !isPlaying && !isRolling && betInput > 0 && betInput <= balance;
  const canCashOut = isPlaying && !isRolling && steps > 0;

  const cashOutPayout = bet * multiplier;

  return (
    <>
      <BetAmountField
        value={betInput}
        onChange={setBetInput}
        balance={balance}
        disabled={isPlaying || isRolling}
      />

      {canCashOut ? (
        <PlayButton
          variant="cashout"
          isAuthed={isAuthed}
          canPlay
          busy={isRolling}
          onPlay={cashOut}
          label={`Cash Out · $${formatMoney(cashOutPayout)} · ${formatMultiplier(multiplier)}`}
        />
      ) : (
        <PlayButton
          isAuthed={isAuthed}
          canPlay={canStart}
          busy={isRolling}
          onPlay={startGame}
          label={isPlaying ? 'Pick a side to cash out' : `Start Hi-Lo · $${formatMoney(betInput)}`}
          busyLabel="Starting…"
        />
      )}

      <FormNote insufficient={isAuthed && betInput > balance} error={error} />
    </>
  );
}
