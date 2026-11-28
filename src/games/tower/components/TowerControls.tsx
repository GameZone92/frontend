import {
  BetAmountField,
  FormNote,
  GameSegmented,
  PlayButton,
  ProfitOnWinField,
  formatMoney,
  formatMultiplier,
  useGameAuthed,
  useGameBalance,
} from '../../core';
import { useTowerStore } from '../store/towerStore';
import type { TowerDifficulty } from '../types';
import { DIFFICULTY_PRESETS, multiplierForRows } from '../utils/tower';

const DIFFICULTY_OPTIONS: { value: TowerDifficulty; label: string; title: string }[] =
  DIFFICULTY_PRESETS.map((p) => ({ value: p.id, label: p.label, title: p.hint }));

export function TowerControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();
  const status = useTowerStore((s) => s.status);
  const betInput = useTowerStore((s) => s.betInput);
  const setBetInput = useTowerStore((s) => s.setBetInput);
  const difficulty = useTowerStore((s) => s.difficulty);
  const setDifficulty = useTowerStore((s) => s.setDifficulty);
  const roundDifficulty = useTowerStore((s) => s.roundDifficulty);
  const currentRow = useTowerStore((s) => s.currentRow);
  const bet = useTowerStore((s) => s.bet);
  const startGame = useTowerStore((s) => s.startGame);
  const cashOut = useTowerStore((s) => s.cashOut);
  const isSubmitting = useTowerStore((s) => s.isSubmitting);
  const isHydrating = useTowerStore((s) => s.isHydrating);
  const error = useTowerStore((s) => s.error);

  const isPlaying = status === 'playing';
  const isBusy = isSubmitting || isHydrating;
  const canStart = !isPlaying && betInput > 0 && betInput <= balance;
  const canCashOut = isPlaying && currentRow > 0;

  const currentMult = multiplierForRows(roundDifficulty, currentRow);
  const cashOutPayout = bet * currentMult;

  return (
    <>
      <BetAmountField
        value={betInput}
        onChange={setBetInput}
        balance={balance}
        disabled={isPlaying || isBusy}
      />

      <GameSegmented
        label="Difficulty"
        labelAside={DIFFICULTY_PRESETS.find((p) => p.id === difficulty)?.hint}
        aria-label="Difficulty"
        options={DIFFICULTY_OPTIONS}
        value={difficulty}
        onChange={setDifficulty}
        disabled={isPlaying || isBusy}
      />

      <ProfitOnWinField
        label="Total profit"
        profit={isPlaying ? cashOutPayout - bet : 0}
        labelAside={formatMultiplier(isPlaying ? currentMult : 1)}
      />

      {canCashOut ? (
        <PlayButton
          variant="cashout"
          isAuthed={isAuthed}
          canPlay={canCashOut}
          busy={isBusy}
          onPlay={cashOut}
          label={
            <span className="flex w-full items-center justify-between gap-2">
              <span>Cash Out</span>
              <span className="tabular-nums">
                ${formatMoney(cashOutPayout)} · {formatMultiplier(currentMult)}
              </span>
            </span>
          }
        />
      ) : (
        <PlayButton
          isAuthed={isAuthed}
          canPlay={!isPlaying && canStart}
          busy={isBusy}
          onPlay={startGame}
          label={
            isPlaying ? 'Pick a tile to start climbing' : `Start Climb · $${formatMoney(betInput)}`
          }
        />
      )}

      <FormNote insufficient={isAuthed && betInput > balance} error={error} />
    </>
  );
}
