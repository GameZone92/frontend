import { useEffect, useState } from 'react';
import {
  BetAmountField,
  FormNote,
  GameButton,
  GameSegmented,
  PlayButton,
  ProfitOnWinField,
  formatMoney,
  formatMultiplier,
  useGameAuthed,
  useGameBalance,
} from '../../core';
import { useChickenStore } from '../store/chickenStore';
import type { ChickenDifficulty } from '../types';
import { DIFFICULTY_PRESETS, getPreset } from '../utils/chicken';

const DIFFICULTY_OPTIONS: { value: ChickenDifficulty; label: string; title: string }[] =
  DIFFICULTY_PRESETS.map((p) => ({
    value: p.id,
    label: p.label,
    title: p.hint,
  }));

export function ChickenControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();

  const status = useChickenStore((s) => s.status);
  const betInput = useChickenStore((s) => s.betInput);
  const setBetInput = useChickenStore((s) => s.setBetInput);
  const difficulty = useChickenStore((s) => s.difficulty);
  const setDifficulty = useChickenStore((s) => s.setDifficulty);

  const currentLane = useChickenStore((s) => s.currentLane);
  const currentMultiplier = useChickenStore((s) => s.currentMultiplier);
  const nextMultiplier = useChickenStore((s) => s.nextMultiplier);
  const currentPayout = useChickenStore((s) => s.currentPayout);
  const bet = useChickenStore((s) => s.bet);

  const startGame = useChickenStore((s) => s.startGame);
  const hopForward = useChickenStore((s) => s.hopForward);
  const cashOut = useChickenStore((s) => s.cashOut);
  const isSubmitting = useChickenStore((s) => s.isSubmitting);
  const error = useChickenStore((s) => s.error);
  const [isCashingOut, setIsCashingOut] = useState(false);

  const isPlaying = status === 'playing';
  const isBetValid = betInput >= 1 && betInput <= 100;
  const canStart = !isPlaying && isBetValid && (betInput <= balance || !isAuthed);
  const canCashOut = isPlaying && currentLane >= 0;
  const currentProfit = isPlaying ? Math.max(0, currentPayout - bet) : 0;

  // Spacebar to hop forward or start game
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        if (isPlaying) {
          if (!isSubmitting) void hopForward();
        } else if (canStart) {
          if (!isSubmitting) void startGame();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, canStart, hopForward, startGame]);

  const activePreset = getPreset(difficulty);

  return (
    <div className="flex flex-col gap-4">
      <BetAmountField
        value={betInput}
        onChange={setBetInput}
        balance={balance}
        disabled={isPlaying || isSubmitting}
      />

      <GameSegmented
        label="Difficulty"
        labelAside={activePreset.hint}
        aria-label="Difficulty"
        options={DIFFICULTY_OPTIONS}
        value={difficulty}
        onChange={setDifficulty}
        disabled={isPlaying || isSubmitting}
      />

      <ProfitOnWinField
        label={isPlaying ? 'Current Profit' : 'Starting Multiplier'}
        profit={isPlaying ? currentProfit : 0}
        labelAside={formatMultiplier(isPlaying ? currentMultiplier : nextMultiplier)}
      />

      {isPlaying ? (
        <div className="flex flex-col gap-2.5">
          <GameButton
            variant="action"
            size="lg"
            className="w-full text-base font-bold shadow-lg shadow-(--g-accent)/20"
            onClick={() => void hopForward()}
            disabled={isSubmitting}
          >
            <span className="flex w-full items-center justify-between">
              <span>Go / Hop Lane</span>
              <span className="text-xs font-semibold tabular-nums opacity-90">
                Next: {formatMultiplier(nextMultiplier)}
              </span>
            </span>
          </GameButton>

          {canCashOut ? (
            <PlayButton
              variant="cashout"
              isAuthed={isAuthed}
              canPlay={canCashOut}
              busy={isCashingOut}
              onPlay={async () => {
                if (isSubmitting || isCashingOut) return;
                setIsCashingOut(true);
                try {
                  await cashOut();
                } finally {
                  setIsCashingOut(false);
                }
              }}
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
            <div className="rounded-xl border border-(--g-border)/60 bg-(--g-surface-2) px-3 py-2 text-center text-xs text-(--g-muted)">
              Hop across Lane 1 to unlock Cash Out
            </div>
          )}
        </div>
      ) : (
        <PlayButton
          isAuthed={isAuthed}
          canPlay={canStart}
          busy={isSubmitting}
          onPlay={() => void startGame()}
          label={`Start Game · $${formatMoney(betInput)}`}
        />
      )}

      <FormNote
        insufficient={isAuthed && betInput > balance}
        error={
          error ||
          (!isPlaying && betInput > 0 && betInput < 1
            ? 'Minimum bet amount is $1.00.'
            : !isPlaying && betInput > 100
              ? 'Maximum bet amount is $100.00.'
              : null)
        }
      />
    </div>
  );
}
