import {
  BetAmountField,
  FormNote,
  GameButton,
  PlayButton,
  ProfitOnWinField,
  formatMoney,
  useGameAuthed,
  useGameBalance,
} from '../../core';
import { useTwistStore } from '../store/twistStore';
import { getRingMultiplier, round2, TWIST_RINGS } from '../utils/twist';

export function TwistControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();

  const betInput = useTwistStore((s) => s.betInput);
  const setBetInput = useTwistStore((s) => s.setBetInput);
  const currentBet = useTwistStore((s) => s.currentBet);
  const levels = useTwistStore((s) => s.levels);
  const status = useTwistStore((s) => s.status);
  const currentMultiplier = useTwistStore((s) => s.currentMultiplier);
  const totalProfit = useTwistStore((s) => s.totalProfit);
  const error = useTwistStore((s) => s.error);
  const clearError = useTwistStore((s) => s.clearError);

  const placeBet = useTwistStore((s) => s.placeBet);
  const cashOutLatest = useTwistStore((s) => s.cashOutLatest);
  const cashOutAll = useTwistStore((s) => s.cashOutAll);
  const resetGame = useTwistStore((s) => s.resetGame);

  const isSpinning = status === 'spinning';
  const isCashingOut = status === 'cashing_out';
  const isBusy = isSpinning || isCashingOut;
  const isActive = status === 'active';

  const activeBetAmount = currentBet > 0 ? currentBet : (betInput > 0 ? betInput : 5);
  const totalBoardMultiplier = currentMultiplier;
  const totalBoardPayout = isActive ? round2(activeBetAmount * totalBoardMultiplier) : 0;

  // Calculate Cash Out Latest: top step of every active ring with progress
  const emStep = levels.emerald > 0 ? getRingMultiplier('emerald', levels.emerald) - getRingMultiplier('emerald', levels.emerald - 1) : 0;
  const amStep = levels.amber > 0 ? getRingMultiplier('amber', levels.amber) - getRingMultiplier('amber', levels.amber - 1) : 0;
  const pmStep = levels.amethyst > 0 ? getRingMultiplier('amethyst', levels.amethyst) - getRingMultiplier('amethyst', levels.amethyst - 1) : 0;
  const latestStepMultiplier = round2(emStep + amStep + pmStep);
  const latestPayout = isActive ? round2(activeBetAmount * latestStepMultiplier) : 0;

  const canPlay = !isBusy && (betInput === 0 || betInput <= balance);
  const hasProgress = levels.emerald > 0 || levels.amber > 0 || levels.amethyst > 0;
  const canCashOutLatest = isActive && !isBusy && hasProgress && latestStepMultiplier > 0;
  const canCashOutAll = isActive && !isBusy && hasProgress && currentMultiplier > 0;

  // Dynamic base potential profit from the configuration
  const baseMultiplier = TWIST_RINGS.emerald.tiers[0] ?? 1.6;
  const profit = isActive
    ? totalProfit > 0
      ? totalProfit
      : totalBoardPayout > activeBetAmount
        ? totalBoardPayout - activeBetAmount
        : totalBoardPayout
    : Math.max(0, (betInput > 0 ? betInput : 5) * baseMultiplier - (betInput > 0 ? betInput : 5));

  const multiplierLabel = isActive
    ? `${currentMultiplier.toFixed(2)}x`
    : `${baseMultiplier.toFixed(2)}x`;

  return (
    <div className="flex w-full flex-col gap-4">
      {/* Bet Amount Input with Quick Buttons (½, 2x) & Preset Chips ($5, $10, $50, $100) */}
      <BetAmountField
        value={betInput}
        onChange={(v) => {
          clearError();
          setBetInput(v);
        }}
        balance={balance}
        disabled={isBusy || isActive}
      />

      {/* Profit on Win field matching GameZone theme */}
      <ProfitOnWinField
        profit={profit}
        labelAside={multiplierLabel}
      />

      {/* Primary Action Button */}
      <div className="pt-1 flex flex-col gap-2">
        <PlayButton
          isAuthed={isAuthed}
          canPlay={canPlay}
          busy={isBusy}
          busyLabel="Spinning Wheel..."
          onPlay={placeBet}
          label={
            betInput === 0
              ? 'Bet'
              : `Bet · $${formatMoney(betInput)}`
          }
        />

        {/* Cashout Buttons: Side-by-side matching BC.Game */}
        <div className="grid grid-cols-2 gap-2 w-full">
          <GameButton
            variant="secondary"
            size="md"
            disabled={!canCashOutLatest}
            onClick={cashOutLatest}
            className="w-full min-h-[46px] py-1"
          >
            <div className="flex flex-col items-center justify-center leading-tight">
              <span className="text-xs font-semibold">Cash Out Latest</span>
              {canCashOutLatest && (
                <span className="font-mono text-[11px] font-bold text-amber-300 tabular-nums">
                  ${formatMoney(latestPayout)} ({latestStepMultiplier.toFixed(1)}x)
                </span>
              )}
            </div>
          </GameButton>

          <GameButton
            variant={canCashOutAll ? 'cashout' : 'secondary'}
            size="md"
            disabled={!canCashOutAll}
            onClick={cashOutAll}
            className="w-full min-h-[46px] py-1"
          >
            <div className="flex flex-col items-center justify-center leading-tight">
              <span className="text-xs font-semibold">Cash Out All</span>
              {canCashOutAll && (
                <span className="font-mono text-[11px] font-bold tabular-nums">
                  ${formatMoney(totalBoardPayout)} ({totalBoardMultiplier.toFixed(1)}x)
                </span>
              )}
            </div>
          </GameButton>
        </div>

        {/* Reset Game Action (Always visible) */}
        <GameButton
          variant="secondary"
          size="md"
          disabled={isBusy}
          onClick={resetGame}
          className="w-full min-h-[46px] py-1"
        >
          <span className="flex items-center justify-center gap-1.5 font-semibold">
            <svg
              viewBox="0 0 24 24"
              className="w-3.5 h-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 12a9 9 0 1 0 3-6.7" />
              <path d="M3 4v5h5" />
            </svg>
            Reset Game
          </span>
        </GameButton>
      </div>

      <FormNote insufficient={isAuthed && betInput > balance && betInput > 0} error={error} />

      {betInput === 0 && (
        <span className="text-center text-[11px] text-white/40">
          ⓘ Betting with $0 will enter demo mode.
        </span>
      )}

      {/* Footnote matching Drill & GameZone theme */}
      <span className="text-center text-[10px] text-white/30">
        Twist rings · Hit gems · Win up to 500x
      </span>
    </div>
  );
}
