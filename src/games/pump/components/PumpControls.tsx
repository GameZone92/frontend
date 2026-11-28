import {
  BetAmountField,
  GameButton,
  GameSegmented,
  PlayButton,
  formatMoney,
  formatMultiplier,
  useGameAuthed,
  useGameBalance,
} from '../../core';
import { usePumpStore } from '../store/pumpStore';
import { DIFFICULTY_CONFIGS, getMaxPumps } from '../utils/pump';
import type { PumpDifficulty } from '../types';

export function BalloonIcon({
  color = 'currentColor',
  className = 'size-3.5',
}: {
  color?: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path
        d="M12 2C7.58 2 4 5.58 4 10C4 14.42 7.58 18 12 18C16.42 18 20 14.42 20 10C20 5.58 16.42 2 12 2Z"
        fill={color}
      />
      <path d="M10 18L14 18L12.7 20.5C12.4 21.1 11.6 21.1 11.3 20.5L10 18Z" fill={color} />
      <ellipse
        cx="14.5"
        cy="6.5"
        rx="1.8"
        ry="1.1"
        transform="rotate(35 14.5 6.5)"
        fill="white"
        fillOpacity="0.75"
      />
    </svg>
  );
}

export function PumpControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();

  const bet = usePumpStore((s) => s.bet);
  const setBet = usePumpStore((s) => s.setBet);
  const difficulty = usePumpStore((s) => s.difficulty);
  const setDifficulty = usePumpStore((s) => s.setDifficulty);
  const status = usePumpStore((s) => s.status);
  const currentStep = usePumpStore((s) => s.currentStep);
  const currentMultiplier = usePumpStore((s) => s.currentMultiplier);
  const nextMultiplier = usePumpStore((s) => s.nextMultiplier);
  const isPumpAnimating = usePumpStore((s) => s.isPumpAnimating);

  const startRound = usePumpStore((s) => s.startRound);
  const pump = usePumpStore((s) => s.pump);
  const cashOut = usePumpStore((s) => s.cashOut);
  const error = usePumpStore((s) => s.error);
  const clearError = usePumpStore((s) => s.clearError);

  const isBusy = isPumpAnimating;
  const isPlaying = status === 'active' || status === 'pumping';
  const isLocked = isPlaying || isBusy;

  const maxPumps = getMaxPumps(difficulty);
  const currentPayout = Math.round(bet * currentMultiplier * 100) / 100;
  const difficulties: PumpDifficulty[] = ['easy', 'medium', 'hard', 'expert'];

  return (
    <div className="flex w-full flex-col gap-4 select-none">
      {/* 1. Bet Amount Field with Presets ($5, $10, $50, $100) & Half/Double (Exact match to Snake) */}
      <BetAmountField
        value={bet}
        onChange={(v) => {
          clearError();
          setBet(v);
        }}
        balance={balance}
        disabled={isLocked}
      />

      {/* 2. Difficulty Selector Tab (GameSegmented matching MinesControls) */}
      <div className="flex flex-col gap-1">
        <GameSegmented
          label="Difficulty"
          labelAside={
            <span
              className="font-mono font-bold"
              style={{ color: DIFFICULTY_CONFIGS[difficulty].color }}
            >
              {DIFFICULTY_CONFIGS[difficulty].tag}
            </span>
          }
          aria-label="Difficulty"
          size="sm"
          options={difficulties.map((d) => {
            const config = DIFFICULTY_CONFIGS[d];
            return {
              value: d,
              label: (
                <span>{config.name}</span>
              ),
            };
          })}
          value={difficulty}
          onChange={setDifficulty}
          disabled={isLocked}
        />
        <p className="text-[11px] text-white/40">{DIFFICULTY_CONFIGS[difficulty].description}</p>
      </div>



      {/* 4. Error Message Banner */}
      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-950/40 px-3 py-2 text-xs text-red-300">
          {error}
        </div>
      )}

      {/* 5. Primary Action Buttons (Matching MinesControls standard) */}
      {isPlaying ? (
        <div className="flex flex-col gap-2 pt-1">
          {/* Pump Next Step Button */}
          <GameButton
            type="button"
            variant="action"
            size="bet"
            onClick={() => void pump()}
            disabled={isBusy}
            className="w-full"
          >
            Pump ({currentStep + 1}/{maxPumps}) · Next {formatMultiplier(nextMultiplier)}
          </GameButton>

          {/* Cash Out Button */}
          <PlayButton
            variant="cashout"
            isAuthed={isAuthed}
            canPlay={!isBusy && currentStep > 0}
            busy={isBusy}
            onPlay={() => void cashOut()}
            mobileFirst={false}
            label={
              <span className="flex w-full items-center justify-between gap-2">
                <span>Cash Out</span>
                <span className="tabular-nums">
                  ${formatMoney(currentPayout)} · {formatMultiplier(currentMultiplier)}
                </span>
              </span>
            }
          />
        </div>
      ) : (
        <div className="pt-1">
          <PlayButton
            isAuthed={isAuthed}
            canPlay={!isBusy && bet > 0 && bet <= balance}
            busy={isBusy}
            busyLabel="Pumping..."
            onPlay={() => void startRound()}
            label={`Place Bet · $${formatMoney(bet)}`}
          />
        </div>
      )}

      {/* Quick Footnote */}
      <span className="text-center text-[12px] text-white/30">
        Pump balloon to advance · Land on multipliers · Avoid pop
      </span>
    </div>
  );
}
