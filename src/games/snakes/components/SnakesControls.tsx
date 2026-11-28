import { useState } from 'react';
import {
  BetAmountField,
  GameButton,
  PlayButton,
  formatMoney,
  formatMultiplier,
  useGameAuthed,
  useGameBalance,
} from '../../core';
import { OptionsList } from '../../../shared/components/ui/OptionsList';
import { useSnakesStore } from '../store/snakesStore';
import { DIFFICULTY_CONFIGS, getDifficultyConfig } from '../utils/snakes';
import type { SnakesDifficulty } from '../types';

export function SnakesControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();

  const bet = useSnakesStore((s) => s.bet);
  const setBet = useSnakesStore((s) => s.setBet);
  const difficulty = useSnakesStore((s) => s.difficulty);
  const setDifficulty = useSnakesStore((s) => s.setDifficulty);
  const status = useSnakesStore((s) => s.status);
  const startRound = useSnakesStore((s) => s.startRound);
  const rollAgain = useSnakesStore((s) => s.rollAgain);
  const cashOut = useSnakesStore((s) => s.cashOut);
  const turbo = useSnakesStore((s) => s.turbo);
  const toggleTurbo = useSnakesStore((s) => s.toggleTurbo);
  const accumulatedMultiplier = useSnakesStore((s) => s.accumulatedMultiplier);
  const currentRollNumber = useSnakesStore((s) => s.currentRollNumber);
  const maxRolls = useSnakesStore((s) => s.maxRolls);
  const error = useSnakesStore((s) => s.error);
  const clearError = useSnakesStore((s) => s.clearError);

  const isSubmitting = useSnakesStore((s) => s.isSubmitting);
  const isHydrating = useSnakesStore((s) => s.isHydrating);

  const isBusy =
    status === 'rolling' ||
    status === 'stepping' ||
    status === 'settling' ||
    isSubmitting ||
    isHydrating;
  const isPlaying = status === 'playing';
  const isLocked = isPlaying || isBusy;

  const isBetValid =
    typeof bet === 'number' &&
    !Number.isNaN(bet) &&
    Number.isFinite(bet) &&
    bet >= 1 &&
    bet <= 1000;
  const hasBalance = bet <= balance;
  const canPlay = !isBusy && isBetValid && hasBalance;

  const playButtonLabel = (() => {
    if (bet < 1) {
      return 'Min Bet $1.00';
    }
    if (bet > 1000) {
      return 'Max Bet $1,000.00';
    }
    if (!hasBalance) {
      return 'Insufficient Balance';
    }
    return `Place Bet · $${formatMoney(bet)}`;
  })();

  const currentCashout = Math.round(bet * accumulatedMultiplier * 100) / 100;
  const [isDifficultyOpen, setIsDifficultyOpen] = useState(false);

  const difficulties: SnakesDifficulty[] = ['easy', 'medium', 'hard', 'expert', 'master'];
  const difficultyOptions = difficulties.map((d) => ({
    value: d,
    label: DIFFICULTY_CONFIGS[d].label,
  }));

  return (
    <div className="flex w-full flex-col gap-4">

      {/* Bet Amount Input with Quick Buttons */}
      <BetAmountField
        value={bet}
        onChange={(v) => {
          clearError();
          setBet(v);
        }}
        balance={balance}
        disabled={isLocked}
      />

      {/* Difficulty Dropdown (OptionsList) */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold text-(--g-muted)">
          <span>Difficulty</span>
          <span
            className="font-mono font-semibold"
            style={{ color: getDifficultyConfig(difficulty).color }}
          >
            {getDifficultyConfig(difficulty).badge}
          </span>
        </div>
        <OptionsList
          open={isDifficultyOpen}
          setOpen={setIsDifficultyOpen}
          label=""
          options={difficultyOptions}
          value={difficulty}
          onChange={(val) => {
            if (!isLocked) {
              setDifficulty(val as SnakesDifficulty);
            }
          }}
          disabled={isLocked}
          className="w-full"
        />
        <p className="text-[11px] text-white/40">{getDifficultyConfig(difficulty).description}</p>
      </div>

      {/* Turbo Draw Toggle */}
      <div className="flex items-center justify-between rounded-(--g-radius) border border-white/10 bg-white/5 px-3 py-2">
        <span className="text-xs font-medium text-white/70">Turbo Draw</span>
        <button
          type="button"
          onClick={toggleTurbo}
          className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
            turbo
              ? 'bg-amber-400 text-black shadow-[0_0_10px_rgba(245,158,11,0.5)]'
              : 'bg-white/10 text-white/60 hover:text-white'
          }`}
        >
          ⚡ {turbo ? 'ON' : 'OFF'}
        </button>
      </div>

      {/* Error message */}
      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-950/40 px-3 py-2 text-xs text-red-300">
          {error}
        </div>
      )}

      {/* Primary Action Buttons (Matching MinesControls standard) */}
      {isPlaying ? (
        <div className="flex flex-col gap-2 pt-1">
          {/* Roll Again Button */}
          <GameButton
            type="button"
            variant="action"
            size="bet"
            onClick={rollAgain}
            disabled={isBusy}
            className="w-full"
          >
            🎲 Roll Again ({currentRollNumber + 1}/{maxRolls})
          </GameButton>

          {/* Cash Out Button */}
          <PlayButton
            variant="cashout"
            isAuthed={isAuthed}
            canPlay={!isBusy && accumulatedMultiplier > 0}
            busy={isBusy}
            onPlay={cashOut}
            mobileFirst={false}
            label={
              <span className="flex w-full items-center justify-between gap-2">
                <span>Cash Out</span>
                <span className="tabular-nums">
                  ${formatMoney(currentCashout)} · {formatMultiplier(accumulatedMultiplier)}
                </span>
              </span>
            }
          />
        </div>
      ) : (
        <div className="pt-1">
          <PlayButton
            isAuthed={isAuthed}
            canPlay={canPlay}
            busy={isBusy}
            busyLabel="Rolling..."
            onPlay={startRound}
            label={playButtonLabel}
          />
        </div>
      )}

      {/* Quick footnote */}
      <span className="text-center text-[10px] text-white/30">
        Roll 2 dice to advance · Land on multipliers · Avoid snakes
      </span>
    </div>
  );
}
