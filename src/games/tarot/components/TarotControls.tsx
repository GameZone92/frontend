import {
  BetAmountField,
  FormNote,
  GameSegmented,
  PlayButton,
  ProfitOnWinField,
  formatMoney,
  useGameAuthed,
  useGameBalance,
} from '../../core';
import { useTarotStore } from '../store/tarotStore';
import type { TarotDifficulty } from '../types';
import { getDifficultyMaxWin } from '../utils/tarot';

const DIFFICULTY_OPTIONS: { value: TarotDifficulty; label: string }[] = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
  { value: 'expert', label: 'Expert' },
];

export function TarotControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();

  const betInput = useTarotStore((s) => s.betInput);
  const setBetInput = useTarotStore((s) => s.setBetInput);
  const difficulty = useTarotStore((s) => s.difficulty);
  const setDifficulty = useTarotStore((s) => s.setDifficulty);
  const status = useTarotStore((s) => s.status);
  const error = useTarotStore((s) => s.error);
  const clearError = useTarotStore((s) => s.clearError);
  const placeBet = useTarotStore((s) => s.placeBet);

  const isPlaying = status !== 'idle' && status !== 'settled';
  const canPlay = !isPlaying && betInput > 0 && betInput <= balance;
  const maxWin = getDifficultyMaxWin(difficulty);
  const maxPayout = (betInput > 0 ? betInput : 10) * maxWin;

  return (
    <div className="flex w-full flex-col gap-4">
      {/* Bet Amount Input with Quick Buttons (½, 2x) */}
      <div className="flex flex-col gap-2">
        <BetAmountField
          value={betInput}
          onChange={(v) => {
            clearError();
            setBetInput(v);
          }}
          balance={balance}
          disabled={isPlaying}
        />
        
      </div>

      {/* Difficulty Selector (Easy, Medium, Hard, Expert) */}
      <GameSegmented
        label="Difficulty"
        labelAside={`Max ${maxWin}x`}
        options={DIFFICULTY_OPTIONS}
        value={difficulty}
        onChange={(d) => {
          clearError();
          setDifficulty(d);
        }}
        disabled={isPlaying}
      />

      {/* Max Potential Profit Display */}
      <ProfitOnWinField
        label="Max Potential Win"
        profit={maxPayout - (betInput > 0 ? betInput : 10)}
        labelAside={`${maxWin.toFixed(0)}x`}
      />

      {/* Primary Action Button */}
      <div className="pt-1">
        <PlayButton
          isAuthed={isAuthed}
          canPlay={canPlay}
          busy={isPlaying}
          busyLabel="Flipping Cards..."
          onPlay={placeBet}
          label={
            betInput > 0
              ? `Bet $${formatMoney(betInput)}`
              : 'Bet'
          }
        />
      </div>

      {/* Error & Balance validation */}
      <FormNote insufficient={isAuthed && betInput > balance && betInput > 0} error={error} />
    </div>
  );
}

