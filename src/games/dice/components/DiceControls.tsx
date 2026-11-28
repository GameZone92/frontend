import { useRef, useState } from 'react';
import {
  BetAmountField,
  FormNote,
  GameInput,
  GameSegmented,
  GameSlider,
  PlayButton,
  ProfitOnWinField,
  useGameAuthed,
  useGameBalance,
} from '../../core';
import { useDiceStore } from '../store/diceStore';
import {
  MAX_TARGET,
  MIN_TARGET,
  TARGET_STEP,
  clampTarget,
  computeMultiplier,
} from '../utils/dice';
import type { DiceMode } from '../types';

const MODE_OPTIONS: { value: DiceMode; label: string }[] = [
  { value: 'under', label: 'Roll Under' },
  { value: 'over', label: 'Roll Over' },
];

/** What the target box accepts while typing: digits with at most one dot and two decimals. */
const TARGET_TYPING = /^\d{0,2}(\.\d{0,2})?$/;

/**
 * Text for the Target box. Typing never reformats or clamps what you're writing: an in-range
 * value goes to the store as you type (so the slider, stage and multiplier follow), anything
 * else waits. Leaving the box (blur or Enter) clamps to 2–98 and formats as `50.00`; Escape
 * puts back the current target. Slider and stage changes refill the box while it isn't focused.
 */
function useTargetText(target: number, setTarget: (n: number) => void) {
  const [text, setText] = useState(target.toFixed(2));
  const [editing, setEditing] = useState(false);
  const [prev, setPrev] = useState(target);
  if (prev !== target) {
    setPrev(target);
    if (!editing) setText(target.toFixed(2));
  }

  const onChange = (v: string) => {
    if (!TARGET_TYPING.test(v)) return;
    setText(v);
    const n = Number(v);
    if (v !== '' && v !== '.' && n >= MIN_TARGET && n <= MAX_TARGET) setTarget(clampTarget(n));
  };

  // Escape reverts and then blurs; the blur's commit must not re-apply the typed text.
  const reverted = useRef(false);

  const commit = () => {
    setEditing(false);
    if (reverted.current) {
      reverted.current = false;
      return;
    }
    const n = Number(text);
    const next = text === '' || text === '.' || !Number.isFinite(n) ? target : clampTarget(n);
    setTarget(next);
    setText(next.toFixed(2));
  };

  const revert = () => {
    reverted.current = true;
    setText(target.toFixed(2));
  };

  return { text, onChange, onFocus: () => setEditing(true), commit, revert };
}

export function DiceControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();
  const status = useDiceStore((s) => s.status);
  const isRequesting = useDiceStore((s) => s.isRequesting);
  const error = useDiceStore((s) => s.error);
  const betInput = useDiceStore((s) => s.betInput);
  const setBetInput = useDiceStore((s) => s.setBetInput);
  const target = useDiceStore((s) => s.target);
  const setTarget = useDiceStore((s) => s.setTarget);
  const mode = useDiceStore((s) => s.mode);
  const setMode = useDiceStore((s) => s.setMode);
  const rollDice = useDiceStore((s) => s.rollDice);

  const targetField = useTargetText(target, setTarget);

  const isRolling = status === 'rolling' || isRequesting;
  const multiplier = computeMultiplier(target, mode);
  const canRoll = !isRolling && betInput > 0 && betInput <= balance;

  return (
    <>
      <BetAmountField
        value={betInput}
        onChange={setBetInput}
        balance={balance}
        disabled={isRolling}
      />

      <GameSegmented
        aria-label="Roll mode"
        options={MODE_OPTIONS}
        value={mode}
        onChange={setMode}
        disabled={isRolling}
      />

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <span className="text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold text-(--g-muted)">Target</span>
          <GameInput
            variant="compact"
            // text, not number: a number box lets the scroll wheel nudge the target and
            // reports half-typed values like "5." as empty
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={targetField.text}
            onChange={(e) => targetField.onChange(e.target.value)}
            onFocus={(e) => {
              targetField.onFocus();
              e.currentTarget.select();
            }}
            onBlur={targetField.commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.currentTarget.blur();
              if (e.key === 'Escape') {
                targetField.revert();
                e.currentTarget.blur();
              }
            }}
            disabled={isRolling}
            aria-label="Target"
            wrapperClassName="w-24"
            className="text-right"
          />
        </div>
        <GameSlider
          min={MIN_TARGET}
          max={MAX_TARGET}
          step={TARGET_STEP}
          value={target}
          onChange={(e) => setTarget(Number(e.target.value))}
          disabled={isRolling}
          aria-label="Target"
        />
      </div>

      <ProfitOnWinField
        profit={betInput * multiplier - betInput}
        labelAside={`${multiplier.toFixed(2)}x`}
      />

      <PlayButton
        isAuthed={isAuthed}
        canPlay={canRoll}
        busy={isRolling}
        onPlay={rollDice}
        label={`Roll Dice · ${multiplier.toFixed(2)}x`}
        busyLabel="Rolling…"
      />

      <FormNote insufficient={isAuthed && betInput > balance} error={error} />
    </>
  );
}
