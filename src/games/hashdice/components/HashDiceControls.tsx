import { useState } from 'react';
import { ArrowUpDown } from 'lucide-react';
import {
  FormNote,
  GameButton,
  GameInput,
  GameSegmented,
  GameSlider,
  PlayButton,
  useGameAuthed,
  useGameBalance,
  useNumberText,
} from '../../core';
import { useHashDiceStore } from '../store/hashDiceStore';
import {
  computeMultiplier,
  targetFromMultiplier,
  winChance,
} from '../utils/hashdice';
import type { HashDiceMode } from '../types';

const MODE_OPTIONS: { value: HashDiceMode; label: string }[] = [
  { value: 'under', label: 'Roll Low (<)' },
  { value: 'over', label: 'Roll High (>)' },
];

const QUICK_AMOUNTS = [
  { label: '10', value: 10 },
  { label: '100', value: 100 },
  { label: '1.0k', value: 1000 },
  { label: '10.0k', value: 10000 },
];

const PAYOUT_PRESETS = [1.01, 2, 10, 100];

export function HashDiceControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();

  const [showAmountSlider, setShowAmountSlider] = useState(false);

  const status = useHashDiceStore((s) => s.status);
  const error = useHashDiceStore((s) => s.error);
  const betInput = useHashDiceStore((s) => s.betInput);
  const setBetInput = useHashDiceStore((s) => s.setBetInput);
  const target = useHashDiceStore((s) => s.target);
  const setTarget = useHashDiceStore((s) => s.setTarget);
  const mode = useHashDiceStore((s) => s.mode);
  const setMode = useHashDiceStore((s) => s.setMode);
  const rollDice = useHashDiceStore((s) => s.rollDice);

  const isAutoRolling = useHashDiceStore((s) => s.isAutoRolling);
  const isRolling = status === 'rolling' || isAutoRolling;
  const multiplier = computeMultiplier(target, mode);
  const chance = winChance(target, mode);
  const canRoll = !isRolling && betInput > 0 && betInput <= balance;

  // Synced input text for Amount
  const [amountText, onAmountText] = useNumberText(betInput, setBetInput, {
    format: (n) => String(n),
    accept: (n) => Number.isFinite(n) && n >= 0,
  });

  // Synced input text for Payout
  const [multText, onMultText] = useNumberText(
    multiplier,
    (n) => setTarget(targetFromMultiplier(n, mode)),
    {
      format: (n) => n.toFixed(2),
      accept: (n) => Number.isFinite(n) && n >= 1.01 && n <= 9900,
    },
  );

  const maxSliderAmount = Math.max(10000, balance > 0 ? balance : 10000);

  return (
    <>
      {/* =====================================================================
          BET AMOUNT (Input, 1/2, 2x, ↕ Toggle at End, Presets / Slider)
          ===================================================================== */}
      <div className="flex flex-col gap-2">
        <GameInput
          label="Bet amount"
          type="number"
          min={0}
          step="any"
          inputMode="decimal"
          value={amountText}
          onChange={(e) => onAmountText(e.target.value)}
          disabled={isRolling}
          prefix={<span className="font-bold text-(--g-success)">$</span>}
          suffix={
            <div className="flex items-center gap-1 shrink-0">
              <GameButton
                variant="adjust"
                size="adjust"
                disabled={isRolling || betInput <= 0}
                onClick={() => setBetInput(Math.max(0, Math.floor((betInput / 2) * 100) / 100))}
                aria-label="Halve bet"
                title="1/2"
              >
                1/2
              </GameButton>
              <GameButton
                variant="adjust"
                size="adjust"
                disabled={isRolling}
                onClick={() => {
                  const doubled = betInput === 0 ? 10 : betInput * 2;
                  setBetInput(balance > 0 ? Math.min(balance, doubled) : doubled);
                }}
                aria-label="Double bet"
                title="2x"
              >
                2x
              </GameButton>
              <button
                type="button"
                onClick={() => setShowAmountSlider((prev) => !prev)}
                disabled={isRolling}
                title={showAmountSlider ? 'Switch to Quick Presets' : 'Switch to Amount Slider'}
                className={`flex h-7 w-7 items-center justify-center rounded-[6px] transition-all active:scale-95 ${showAmountSlider
                    ? 'bg-(--g-primary) text-(--g-primary-fg) shadow-sm'
                    : 'bg-(--g-surface-3) text-(--g-fg)/80 hover:bg-(--g-surface-3)/70 hover:text-(--g-fg)'
                  } disabled:opacity-40`}
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
              </button>
            </div>
          }
        />

        {/* Toggled View: Quick Presets OR Min/Max Slider */}
        {!showAmountSlider ? (
          <div className="grid grid-cols-4 gap-1.5">
            {QUICK_AMOUNTS.map((q) => {
              return (
                <GameButton
                  key={q.value}
                  variant="chip"
                  size="sm"
                  disabled={isRolling}
                  onClick={() => setBetInput(q.value)}
                >
                  {q.label}
                </GameButton>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-(--g-radius) border border-(--g-border) bg-(--g-input) px-3 py-2">
            <GameButton
              variant="adjust"
              size="adjust"
              onClick={() => setBetInput(0)}
              disabled={isRolling}
            >
              Min
            </GameButton>
            <GameSlider
              min={0}
              max={maxSliderAmount}
              step={10}
              value={Math.min(betInput, maxSliderAmount)}
              onChange={(e) => setBetInput(Number(e.target.value))}
              disabled={isRolling}
              aria-label="Bet amount"
              className="flex-1"
            />
            <GameButton
              variant="adjust"
              size="adjust"
              onClick={() => setBetInput(balance > 0 ? balance : 10000)}
              disabled={isRolling}
            >
              Max
            </GameButton>
          </div>
        )}
      </div>

      {/* =====================================================================
          CONDITION MODE (ROLL LOW / ROLL HIGH via GameSegmented)
          ===================================================================== */}
      <GameSegmented
        aria-label="Roll mode"
        options={MODE_OPTIONS}
        value={mode}
        onChange={setMode}
        disabled={isRolling}
      />

      {/* =====================================================================
          PAYOUT / AUTO CASH-OUT TARGET (Inline compact field matching theme)
          ===================================================================== */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <span className="text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold text-(--g-muted)">
            Payout
          </span>
          <span className="text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] text-(--g-muted) tabular-nums">
            Chance {(chance * 100).toFixed(2)}%
          </span>
          <GameInput
            variant="compact"
            type="number"
            min={1.01}
            max={9900}
            step={0.05}
            inputMode="decimal"
            value={multText}
            onChange={(e) => onMultText(e.target.value)}
            disabled={isRolling}
            aria-label="Payout"
            suffix={
              <span className="text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] text-(--g-muted)">
                ×
              </span>
            }
            wrapperClassName="w-28"
            className="text-right"
          />
        </div>

        {/* Quick Payout Chips */}
        <div className="grid grid-cols-4 gap-1.5">
          {PAYOUT_PRESETS.map((p) => {
            return (
              <GameButton
                key={p}
                variant="chip"
                size="sm"
                disabled={isRolling}
                onClick={() => setTarget(targetFromMultiplier(p, mode))}
              >
                {p}×
              </GameButton>
            );
          })}
        </div>
      </div>

      {/* =====================================================================
          MAIN PLAY/BET BUTTON (Matching Theme PlayButton)
          ===================================================================== */}
      <PlayButton
        isAuthed={isAuthed}
        canPlay={canRoll}
        busy={isRolling}
        onPlay={rollDice}
        label={isRolling ? 'Rolling…' : `Roll Dice · ${multiplier.toFixed(2)}x`}
        busyLabel="Rolling…"
      />

      <FormNote insufficient={isAuthed && betInput > balance} error={error} />
    </>
  );
}
