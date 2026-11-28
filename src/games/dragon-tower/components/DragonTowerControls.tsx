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
import { useDragonTowerStore } from '../store/dragonTowerStore';
import type { DragonTowerDifficulty } from '../types';
import { DIFFICULTY_PRESETS, multiplierForRows } from '../utils/dragonTower';

const DIFFICULTY_OPTIONS: OptionsListOption[] = DIFFICULTY_PRESETS.map((p) => ({
  value: p.id,
  label: `${p.label} (${p.hint})`,
}));

export function DragonTowerControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();

  const status = useDragonTowerStore((s) => s.status);
  const betInput = useDragonTowerStore((s) => s.betInput);
  const setBetInput = useDragonTowerStore((s) => s.setBetInput);
  const difficulty = useDragonTowerStore((s) => s.difficulty);
  const setDifficulty = useDragonTowerStore((s) => s.setDifficulty);
  const roundDifficulty = useDragonTowerStore((s) => s.roundDifficulty);
  const currentRow = useDragonTowerStore((s) => s.currentRow);
  const bet = useDragonTowerStore((s) => s.bet);
  const startGame = useDragonTowerStore((s) => s.startGame);
  const cashOut = useDragonTowerStore((s) => s.cashOut);
  const randomPick = useDragonTowerStore((s) => s.randomPick);
  const isSubmitting = useDragonTowerStore((s) => s.isSubmitting);
  const error = useDragonTowerStore((s) => s.error);
  const resetBoard = useDragonTowerStore((s) => s.resetBoard);

  const [isDifficultyOpen, setIsDifficultyOpen] = useState(false);

  const isPlaying = status === 'playing';
  const insufficient = isAuthed && betInput > balance;
  const canStart = !isPlaying && betInput > 0 && !insufficient && !isSubmitting;
  const canCashOut = isPlaying && currentRow > 0 && !isSubmitting;

  const currentMult = isPlaying
    ? multiplierForRows(roundDifficulty, currentRow)
    : multiplierForRows(difficulty, 1);
  const cashOutPayout = isPlaying ? Math.round(bet * currentMult * 100) / 100 : 0;
  const currentProfit = isPlaying
    ? (currentRow > 0 ? Math.max(0, cashOutPayout - bet) : bet * Math.max(0, currentMult - 1))
    : betInput * Math.max(0, currentMult - 1);

  return (
    <>
      {/* Bet Amount */}
      <div
        onFocusCapture={() => {
          if (!isPlaying) {
            resetBoard();
          }
        }}
      >
        <BetAmountField
          value={betInput}
          onChange={setBetInput}
          balance={balance}
          disabled={isPlaying}
        />
      </div>

      {/* Difficulty Dropdown (OptionsList like Moles) */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold text-(--g-muted)">
          <span>Difficulty</span>
        </div>
        <OptionsList
          open={isDifficultyOpen}
          setOpen={(open) => {
            if (open && !isPlaying) {
              resetBoard();
            }
            setIsDifficultyOpen(open);
          }}
          label=""
          options={DIFFICULTY_OPTIONS}
          value={difficulty}
          onChange={(val) => {
            if (!isPlaying) {
              setDifficulty(val as DragonTowerDifficulty);
            }
          }}
          disabled={isPlaying}
          className="w-full"
        />
      </div>

      {/* Total Profit Field with Multiplier */}
      <ProfitOnWinField
        label={isPlaying && currentRow > 0 ? 'Current profit' : 'Profit on win'}
        profit={currentProfit}
        labelAside={formatMultiplier(currentMult)}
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
                ${formatMoney(cashOutPayout)} · {formatMultiplier(currentMult)}
              </span>
            </span>
          }
        />
      ) : (
        <PlayButton
          isAuthed={isAuthed}
          canPlay={canStart}
          onPlay={() => void startGame()}
          label={isPlaying ? 'Pick a tile' : `Bet · $${formatMoney(betInput)}`}
          busyLabel="Pick a tile"
        />
      )}

      {/* Random Pick Button (Active during play) */}
      <GameButton
        variant="action"
        size="lg"
        className="w-full font-semibold transition-all"
        disabled={!isPlaying || isSubmitting}
        onClick={randomPick}
      >
        Random Pick
      </GameButton>

      <FormNote insufficient={insufficient} error={error} />
    </>
  );
}
