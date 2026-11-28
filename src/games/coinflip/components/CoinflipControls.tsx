import {
  BetAmountField,
  FormNote,
  PlayButton,
  ProfitOnWinField,
  formatMoney,
  formatMultiplier,
  useGameAuthed,
  useGameBalance,
} from '../../core';
import { useCoinflipStore } from '../store/coinflipStore';
import { multiplierFor } from '../utils/coinflip';

export function CoinflipControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();
  const status = useCoinflipStore((s) => s.status);
  const betInput = useCoinflipStore((s) => s.betInput);
  const setBetInput = useCoinflipStore((s) => s.setBetInput);
  const cashOut = useCoinflipStore((s) => s.cashOut);
  const multiplier = useCoinflipStore((s) => s.multiplier);
  const steps = useCoinflipStore((s) => s.steps);
  const bet = useCoinflipStore((s) => s.bet);
  const isRequesting = useCoinflipStore((s) => s.isRequesting);
  const error = useCoinflipStore((s) => s.error);

  const isFlipping = status === 'flipping';
  const isPlaying = status === 'playing';
  const isIdle = status === 'idle';
  const isRolling = isRequesting;
  const canCashOut = isPlaying && !isRolling && steps > 0;
  const cashOutPayout = bet * multiplier;
  const betLocked = !isIdle || isRolling;

  const stake = isPlaying ? bet : betInput;
  const nextMult = multiplierFor(steps + 1);

  return (
    <>
      <BetAmountField
        value={betInput}
        onChange={setBetInput}
        balance={balance}
        disabled={betLocked}
      />

      <ProfitOnWinField
        label={isPlaying ? 'Profit on next win' : 'Profit on win'}
        profit={stake * nextMult - stake}
        labelAside={formatMultiplier(nextMult)}
      />

      {canCashOut ? (
        <PlayButton
          variant="cashout"
          isAuthed={isAuthed}
          canPlay={canCashOut}
          busy={isRolling}
          onPlay={cashOut}
          label={`Cash Out · $${formatMoney(cashOutPayout)} · ${formatMultiplier(multiplier)}`}
        />
      ) : (
        // Calls are made on the stage (Heads / Tails); this button only prompts sign-in.
        <PlayButton
          isAuthed={isAuthed}
          canPlay={false}
          busy={isFlipping || isRolling}
          onPlay={() => undefined}
          label="Call Heads or Tails →"
          busyLabel={isFlipping ? 'Flipping…' : 'Starting…'}
        />
      )}

      <FormNote insufficient={isAuthed && betInput > balance} error={error} />
    </>
  );
}
