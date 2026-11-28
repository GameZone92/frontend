import {
  BetAmountField,
  FormNote,
  GameSegmented,
  PlayButton,
  ProfitOnWinField,
  cn,
  formatMoney,
  useGameAuthed,
  useGameBalance,
  type SegmentOption,
} from '../../core';
import { useDoubleStore } from '../store/doubleStore';
import type { DoubleColor } from '../types';
import { PAYOUT_BY_COLOR, colorLabel } from '../utils/double';

const SWATCH: Record<DoubleColor, string> = {
  red: 'bg-(--g-danger)',
  green: 'bg-(--g-success)',
  black: 'bg-(--g-bg) ring-1 ring-(--g-border)',
};

const COLOR_OPTIONS: SegmentOption<DoubleColor>[] = (['red', 'green', 'black'] as const).map(
  (c) => ({
    value: c,
    label: (
      <span className="flex flex-col items-center gap-1">
        <span className="flex items-center gap-1.5">
          <span className={cn('size-2.5 rounded-full', SWATCH[c])} />
          {colorLabel(c)}
        </span>
        <span className="text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-bold tabular-nums text-(--g-muted)">
          ×{PAYOUT_BY_COLOR[c]}
        </span>
      </span>
    ),
    className: 'h-14',
  }),
);

export function DoubleControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();
  const status = useDoubleStore((s) => s.status);
  const betInput = useDoubleStore((s) => s.betInput);
  const setBetInput = useDoubleStore((s) => s.setBetInput);
  const pickColor = useDoubleStore((s) => s.pickColor);
  const setPickColor = useDoubleStore((s) => s.setPickColor);
  const spin = useDoubleStore((s) => s.spin);
  const error = useDoubleStore((s) => s.error);

  const isBettingOpen = status === 'betting';
  const isRolling = status === 'rolling';
  const isResolved = status === 'resolved';
  const isSubmitting = useDoubleStore((s) => s.isSubmitting);
  const insufficient = isAuthed && betInput > balance;
  const payout = PAYOUT_BY_COLOR[pickColor];

  const busyLabel = isSubmitting
    ? 'Placing Bet…'
    : isRolling
    ? 'Rolling…'
    : isResolved
    ? 'Starting Next Round…'
    : 'Waiting…';

  return (
    <>
      <BetAmountField
        value={betInput}
        onChange={setBetInput}
        balance={balance}
        disabled={!isBettingOpen || isSubmitting}
      />

      <GameSegmented
        label="Select colour"
        aria-label="Select colour"
        options={COLOR_OPTIONS}
        value={pickColor}
        onChange={setPickColor}
        disabled={!isBettingOpen || isSubmitting}
      />

      <ProfitOnWinField profit={betInput * payout - betInput} labelAside={`${payout}x`} />

      <PlayButton
        isAuthed={isAuthed}
        canPlay={!insufficient && isBettingOpen && !isSubmitting}
        busy={!isBettingOpen || isSubmitting}
        onPlay={spin}
        label={`Bet on ${colorLabel(pickColor)} · $${formatMoney(betInput)}`}
        busyLabel={busyLabel}
      />

      <FormNote insufficient={insufficient} />

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/15 px-3 py-2 text-xs font-semibold text-red-400">
          {error}
        </div>
      )}
    </>
  );
}

