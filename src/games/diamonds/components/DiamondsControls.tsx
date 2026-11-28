import {
  BetAmountField,
  FormNote,
  PlayButton,
  ProfitOnWinField,
  formatMoney,
  useGameAuthed,
  useGameBalance,
} from '../../core';
import { useDiamondsStore } from '../store/diamondsStore';
import { DIAMONDS_CONFIG, MAX_MULTIPLIER } from '../utils/diamonds';

export function DiamondsControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();

  const betInput = useDiamondsStore((s) => s.betInput);
  const setBetInput = useDiamondsStore((s) => s.setBetInput);
  const status = useDiamondsStore((s) => s.status);
  const isRequesting = useDiamondsStore((s) => s.isRequesting);
  const error = useDiamondsStore((s) => s.error);
  const clearError = useDiamondsStore((s) => s.clearError);
  const placeBet = useDiamondsStore((s) => s.placeBet);

  const isBusy = status === 'rolling' || isRequesting;
  const canPlay = !isBusy && betInput > 0 && betInput <= balance;

  const maxProfit = Math.max(0, betInput * MAX_MULTIPLIER - betInput);

  return (
    <div className="flex w-full flex-col gap-4">
      {/* Bet Amount Input with Quick Double/Half and Preset Chips */}
      <BetAmountField
        value={betInput}
        onChange={(v) => {
          clearError();
          setBetInput(v);
        }}
        balance={balance}
        disabled={isBusy}
      />

      {/* Max Profit on Win Calculation */}
      <ProfitOnWinField
        label="Max Profit"
        profit={maxProfit}
        labelAside="50.00x"
      />

      {/* Primary Bet Button */}
      <div className="pt-1">
        <PlayButton
          isAuthed={isAuthed}
          canPlay={canPlay}
          busy={isBusy}
          busyLabel="Dealing Gems..."
          onPlay={placeBet}
          label={`Place Bet · $${formatMoney(betInput)}`}
        />
      </div>

      <FormNote insufficient={isAuthed && betInput > balance} error={error} />

      {/* Game Footnote */}
      <div className="flex flex-col items-center gap-1 text-center text-[11px] text-white/35">
        <span>5 Diamonds · 7 Colors · {Number.isInteger(DIAMONDS_CONFIG.getRtp() * 100) ? (DIAMONDS_CONFIG.getRtp() * 100).toFixed(0) : (DIAMONDS_CONFIG.getRtp() * 100).toFixed(2)}% RTP</span>
        <span className="text-[10px] text-white/20">Provably Fair Stake Original</span>
      </div>
    </div>
  );
}
