import {
  BetAmountField,
  FormNote,
  GameButton,
  GameSegmented,
  PlayButton,
  ShuffleIcon,
  TrashIcon,
  formatMoney,
  useGameAuthed,
  useGameBalance,
} from '../../core';
import { useBarsStore } from '../store/barsStore';
import { DIFFICULTY_CONFIG, MAX_PICKS } from '../utils/bars';
import type { BarsDifficulty } from '../types';

const DIFFICULTY_OPTIONS: { value: BarsDifficulty; label: string; title: string }[] = [
  { value: 'easy', label: 'Easy', title: 'Frequent wins with safe, steady multipliers' },
  { value: 'medium', label: 'Medium', title: 'Balanced risk and reward with solid multipliers' },
  { value: 'hard', label: 'Hard', title: 'High volatility with potent payouts' },
  { value: 'expert', label: 'Expert', title: 'Extreme volatility chasing colossal multipliers up to 3,000x' },
];

export function BarsControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();

  const betInput = useBarsStore((s) => s.betInput);
  const setBetInput = useBarsStore((s) => s.setBetInput);
  const difficulty = useBarsStore((s) => s.difficulty);
  const setDifficulty = useBarsStore((s) => s.setDifficulty);
  const selectedIndices = useBarsStore((s) => s.selectedIndices);
  const randomPick = useBarsStore((s) => s.randomPick);
  const clearPicks = useBarsStore((s) => s.clearPicks);
  const status = useBarsStore((s) => s.status);
  const isRequesting = useBarsStore((s) => s.isRequesting);
  const error = useBarsStore((s) => s.error);
  const clearError = useBarsStore((s) => s.clearError);
  const placeBet = useBarsStore((s) => s.placeBet);

  const isBusy = status === 'rolling' || isRequesting;
  const canPlay =
    !isBusy && betInput > 0 && betInput <= balance && selectedIndices.length > 0;

  const currentDiffConfig = DIFFICULTY_CONFIG[difficulty];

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

      {/* Difficulty Level Selector - GameSegmented matching Chicken game */}
      <GameSegmented
        label="Difficulty"
        labelAside={`max ${currentDiffConfig.maxWin}`}
        aria-label="Difficulty"
        options={DIFFICULTY_OPTIONS}
        value={difficulty}
        onChange={(d) => {
          clearError();
          setDifficulty(d);
        }}
        disabled={isBusy}
      />

      {/* Selected Bars Counter & Action Buttons matching other games */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <span className="text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold text-(--g-muted)">
            Picks
          </span>
          <span className="text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))] font-bold tabular-nums text-(--g-fg)">
            {selectedIndices.length}/{MAX_PICKS}
          </span>
        </div>

        <div className="flex flex-col gap-2 w-full">
          <GameButton
            variant="secondary"
            size="md"
            disabled={isBusy}
            onClick={randomPick}
            className="w-full"
          >
            <ShuffleIcon />
            Random Pick
          </GameButton>
          <GameButton
            variant="secondary"
            size="md"
            disabled={isBusy || selectedIndices.length === 0}
            onClick={clearPicks}
            className="w-full"
          >
            <TrashIcon />
            Clear Table
          </GameButton>
        </div>
      </div>

      {/* Primary Bet Button */}
      <div className="pt-1">
        <PlayButton
          isAuthed={isAuthed}
          canPlay={canPlay}
          busy={isBusy}
          busyLabel="Revealing Multipliers..."
          onPlay={placeBet}
          label={`Place Bet · $${formatMoney(betInput)}`}
        />
      </div>

      <FormNote insufficient={isAuthed && betInput > balance} error={error} />

      {/* Game Footnote */}
      <div className="flex flex-col items-center gap-1 text-center text-[11px] text-white/35">
        <span>5×6 Grid · 30 Gold Bars · 98.00% RTP</span>
        <span className="text-[10px] text-white/20">Provably Fair Stake Original</span>
      </div>
    </div>
  );
}
