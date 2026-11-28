import {
  BetAmountField,
  FormNote,
  GameButton,
  GameInput,
  PlayButton,
  ProfitOnWinField,
  cn,
  formatMoney,
  useGameAuthed,
  useGameBalance,
  useNumberText,
} from '../../core';
import { useSlideStore } from '../store/slideStore';
import {
  clampTarget,
  getRandomTarget,
  MIN_TARGET,
  TARGET_PRESETS,
  targetFromChance,
  winChance,
} from '../utils/slide';
import { SlideLiveBets } from './SlideLiveBets';

export function SlideControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();

  const status = useSlideStore((s) => s.status);
  const error = useSlideStore((s) => s.error);
  const betInput = useSlideStore((s) => s.betInput);
  const setBetInput = useSlideStore((s) => s.setBetInput);
  const target = useSlideStore((s) => s.target);
  const setTarget = useSlideStore((s) => s.setTarget);
  const lastResult = useSlideStore((s) => s.lastResult);

  const userBetInCurrentRound = useSlideStore((s) => s.userBetInCurrentRound);
  const userQueuedBet = useSlideStore((s) => s.userQueuedBet);
  const placeUserBet = useSlideStore((s) => s.placeUserBet);
  const cancelQueuedBet = useSlideStore((s) => s.cancelQueuedBet);

  const [targetText, onTargetText] = useNumberText(
    target,
    (n) => setTarget(clampTarget(n)),
    {
      format: (n) => n.toFixed(2),
      accept: Number.isFinite,
    },
  );

  const chance = winChance(target);
  const [chanceText, onChanceText] = useNumberText(
    chance,
    (n) => setTarget(targetFromChance(n)),
    {
      format: (n) => n.toFixed(2),
      accept: Number.isFinite,
    },
  );

  const isSliding = status === 'sliding';
  const hasBetCurrent = userBetInCurrentRound !== null;
  const hasBetQueued = userQueuedBet !== null;

  let buttonLabel = 'Add Bet';
  let buttonAction = () => placeUserBet();
  let isButtonBusy = false;

  if (status === 'resolved' && lastResult) {
    if (lastResult.kind === 'win') {
      buttonLabel = `✓ Won +$${formatMoney(lastResult.payout)}`;
    } else {
      buttonLabel = `Bust −$${formatMoney(Math.abs(lastResult.profit))}`;
    }
    isButtonBusy = true;
  } else if (hasBetCurrent) {
    buttonLabel = `✓ Bet Placed ($${formatMoney(userBetInCurrentRound.bet)})`;
    isButtonBusy = true;
  } else if (hasBetQueued) {
    buttonLabel = 'Queued for Next Round (Cancel)';
    buttonAction = () => cancelQueuedBet();
  } else if (isSliding) {
    buttonLabel = 'Bet for Next Round';
  } else if (status === 'countdown') {
    buttonLabel = 'Add Bet';
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Bet Amount Input with 1/2 and 2x */}
      <BetAmountField
        value={betInput}
        onChange={setBetInput}
        balance={balance}
        disabled={isSliding}
      />

      {/* Target Multiplier (Full Width) */}
      <div className="flex flex-col gap-1.5 w-full">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
          <span>Target Multiplier</span>
          {/* Stake Shuffle/Randomizer Button */}
          <button
            type="button"
            disabled={isSliding}
            onClick={() => setTarget(getRandomTarget())}
            className="text-(--g-success) hover:text-(--g-success)/80 transition-colors text-[11px] font-bold"
            title="Randomize Target"
          >
            🎲 Random
          </button>
        </div>
        <GameInput
          type="number"
          min={MIN_TARGET}
          step="0.1"
          value={targetText}
          onChange={(e) => onTargetText(e.target.value)}
          disabled={isSliding}
          suffix={<span className="text-xs text-slate-400 font-bold">×</span>}
        />
      </div>

      {/* Win Chance % (Full Width) */}
      <div className="flex flex-col gap-1.5 w-full">
        <div className="text-xs font-semibold text-slate-400">
          Win Chance
        </div>
        <GameInput
          type="number"
          min="0.01"
          max="98"
          step="0.1"
          value={chanceText}
          onChange={(e) => onChanceText(e.target.value)}
          disabled={isSliding}
          suffix={<span className="text-xs text-slate-400 font-bold">%</span>}
        />
      </div>

      {/* Target Multiplier Preset Buttons */}
      <div className="grid grid-cols-5 gap-1.5 w-full">
        {TARGET_PRESETS.map((p) => (
          <GameButton
            key={p}
            variant="chip"
            size="none"
            aria-pressed={target === p}
            disabled={isSliding}
            onClick={() => setTarget(p)}
            className="h-8 text-xs font-bold"
          >
            {p}×
          </GameButton>
        ))}
      </div>

      {/* Profit On Win Field */}
      <ProfitOnWinField
        profit={betInput * target - betInput}
        labelAside={`${target.toFixed(2)}x`}
      />

      {/* Main Action Play Button */}
      <PlayButton
        isAuthed={isAuthed}
        canPlay={!hasBetCurrent && betInput > 0 && betInput <= balance}
        busy={isButtonBusy}
        onPlay={buttonAction}
        label={buttonLabel}
        className={cn(
          status === 'resolved' && lastResult?.kind === 'win' && 'bg-(--g-success) text-(--g-success-fg) shadow-[0_0_12px_color-mix(in_oklab,var(--g-success)_40%,transparent)]',
          status === 'resolved' && lastResult?.kind === 'loss' && 'bg-[#ef4444] text-white shadow-[0_0_12px_rgba(239,68,68,0.4)]',
          status !== 'resolved' && hasBetCurrent && 'bg-[#fbbf24] text-[#071824] hover:bg-[#fcd34d] font-black opacity-95 shadow-[0_0_12px_rgba(251,191,36,0.4)]',
          hasBetQueued && 'bg-[#f59e0b] text-[#071824] hover:bg-[#d97706]',
        )}
      />

      <FormNote error={error} />

      {/* Live Players / Active Bets Stream */}
      <SlideLiveBets />
    </div>
  );
}
