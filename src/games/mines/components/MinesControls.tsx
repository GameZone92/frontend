import {
  BetAmountField,
  FormNote,
  GameButton,
  GameSegmented,
  GameSlider,
  PlayButton,
  ProfitOnWinField,
  formatMoney,
  formatMultiplier,
  useGameAuthed,
  useGameBalance,
} from '../../core';
import { useMinesStore } from '../store/minesStore';
import { DIFFICULTY_PRESETS, GRID_SIZE, MAX_MINES, MIN_MINES } from '../utils/mines';

const PRESET_OPTIONS: { value: string; label: string; title: string }[] = DIFFICULTY_PRESETS.map(
  (p) => ({ value: p.id, label: p.label, title: p.hint }),
);

export function MinesControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();
  const status = useMinesStore((s) => s.status);
  const betInput = useMinesStore((s) => s.betInput);
  const setBetInput = useMinesStore((s) => s.setBetInput);
  const mineCount = useMinesStore((s) => s.mineCount);
  const setMineCount = useMinesStore((s) => s.setMineCount);
  const autoPickCount = useMinesStore((s) => s.autoPickCount);
  const setAutoPickCount = useMinesStore((s) => s.setAutoPickCount);
  const startGame = useMinesStore((s) => s.startGame);
  const cashOut = useMinesStore((s) => s.cashOut);
  const autoPickReveal = useMinesStore((s) => s.autoPickReveal);
  const autoPicking = useMinesStore((s) => s.autoPicking);
  const isHydrating = useMinesStore((s) => s.isHydrating);
  const isSubmitting = useMinesStore((s) => s.isSubmitting);
  const error = useMinesStore((s) => s.error);
  const clearError = useMinesStore((s) => s.clearError);
  const currentMultiplier = useMinesStore((s) => s.currentMultiplier);
  const currentPayout = useMinesStore((s) => s.currentPayout);
  const revealed = useMinesStore((s) => s.revealed);
  const bet = useMinesStore((s) => s.bet);

  const isPlaying = status === 'playing';
  const picks = revealed.length;
  const safeRemaining = GRID_SIZE - mineCount - picks;
  const maxAutoPick = Math.max(1, safeRemaining > 0 ? safeRemaining : GRID_SIZE - mineCount);
  const busy = isHydrating || isSubmitting;

  const cashOutPayout = currentPayout || bet * currentMultiplier;

  const canStart = !busy && !isPlaying && betInput > 0 && betInput <= balance;
  const canCashOut = !busy && isPlaying && picks > 0;
  const canAutoPick = !busy && isPlaying && !autoPicking && safeRemaining > 0;

  const activePreset = DIFFICULTY_PRESETS.find((p) => p.mines === mineCount)?.id ?? '';

  return (
    <>
      {error ? (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-(--g-radius) border border-(--g-danger)/40 bg-(--g-danger)/10 px-3 py-2 text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))] text-(--g-danger)"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={clearError}
            className="shrink-0 text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold text-(--g-danger)/80 transition-colors hover:text-(--g-danger)"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      <BetAmountField
        value={betInput}
        onChange={setBetInput}
        balance={balance}
        disabled={busy || isPlaying}
      />

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <span className="text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold text-(--g-muted)">Mines</span>
          <span className="text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))] font-bold tabular-nums text-(--g-fg)">{mineCount}</span>
        </div>
        <GameSlider
          min={MIN_MINES}
          max={MAX_MINES}
          value={mineCount}
          onChange={(e) => setMineCount(Number(e.target.value))}
          disabled={busy || isPlaying}
          aria-label="Mine count"
        />
        <GameSegmented
          aria-label="Difficulty"
          size="sm"
          options={PRESET_OPTIONS}
          value={activePreset}
          onChange={(id) => {
            const preset = DIFFICULTY_PRESETS.find((p) => p.id === id);
            if (preset) setMineCount(preset.mines);
          }}
          disabled={busy || isPlaying}
        />
      </div>

      <ProfitOnWinField
        label="Total profit"
        profit={isPlaying ? cashOutPayout - bet : 0}
        labelAside={formatMultiplier(isPlaying ? currentMultiplier : 1)}
      />

      {canCashOut ? (
        <PlayButton
          variant="cashout"
          isAuthed={isAuthed}
          canPlay={canCashOut}
          onPlay={() => void cashOut()}
          label={
            <span className="flex w-full items-center justify-between gap-2">
              <span>Cash Out</span>
              <span className="tabular-nums">
                ${formatMoney(cashOutPayout)} · {formatMultiplier(currentMultiplier)}
              </span>
            </span>
          }
        />
      ) : (
        <PlayButton
          isAuthed={isAuthed}
          canPlay={canStart}
          onPlay={() => void startGame()}
          label={
            isPlaying
              ? picks === 0
                ? 'Reveal a tile to cash out'
                : 'Riding...'
              : `Place Bet · $${formatMoney(betInput)}`
          }
        />
      )}

      <div className="flex flex-col gap-2 rounded-(--g-radius) border border-(--g-border) bg-(--g-surface-2)/50 p-3">
        <div className="flex items-center justify-between gap-3">
          <span className="text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold text-(--g-muted)">Auto-pick</span>
          <span className="text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))] font-bold tabular-nums text-(--g-fg)">{autoPickCount}</span>
        </div>
        <GameSlider
          min={1}
          max={maxAutoPick}
          value={Math.min(autoPickCount, maxAutoPick)}
          onChange={(e) => setAutoPickCount(Number(e.target.value))}
          disabled={busy || autoPicking}
          aria-label="Auto-pick count"
        />
        <GameButton
          variant="action"
          size="md"
          className="w-full text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))]"
          disabled={!canAutoPick}
          onClick={() => void autoPickReveal()}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M5 3v18l7-5 7 5V3z" />
          </svg>
          {autoPicking ? 'Picking...' : `Auto-Pick ${autoPickCount}`}
        </GameButton>
      </div>

      <FormNote insufficient={isAuthed && betInput > balance} />
    </>
  );
}
