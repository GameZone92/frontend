import {
  BetAmountField,
  FormNote,
  GameSegmented,
  GameSlider,
  PlayButton,
  useGameAuthed,
  useGameBalance,
} from '../../core';
import { useWheelStore } from '../store/wheelStore';
import type { WheelRisk, WheelSegments } from '../types';

const RISK_OPTIONS: { value: WheelRisk; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Med' },
  { value: 'high', label: 'High' },
];

export function WheelControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();
  const status = useWheelStore((s) => s.status);
  const isRequesting = useWheelStore((s) => s.isRequesting);
  const error = useWheelStore((s) => s.error);
  const betInput = useWheelStore((s) => s.betInput);
  const setBetInput = useWheelStore((s) => s.setBetInput);
  const risk = useWheelStore((s) => s.risk);
  const setRisk = useWheelStore((s) => s.setRisk);
  const segments = useWheelStore((s) => s.segments);
  const setSegments = useWheelStore((s) => s.setSegments);
  const spin = useWheelStore((s) => s.spin);

  const isSpinning = status === 'spinning' || isRequesting;
  const canSpin = !isSpinning && betInput > 0 && betInput <= balance;

  return (
    <>
      <BetAmountField
        value={betInput}
        onChange={setBetInput}
        balance={balance}
        disabled={isSpinning}
      />

      <GameSegmented
        label="Risk"
        aria-label="Risk"
        options={RISK_OPTIONS}
        value={risk}
        onChange={setRisk}
        disabled={isSpinning}
      />

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <span className="text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold text-(--g-muted)">Segments</span>
          <span className="text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))] font-bold tabular-nums text-(--g-fg)">{segments}</span>
        </div>
        <GameSlider
          min={10}
          max={50}
          step={10}
          value={segments}
          onChange={(e) => setSegments(Number(e.target.value) as WheelSegments)}
          disabled={isSpinning}
          aria-label="Wheel segments"
        />
        <div className="flex justify-between text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold tabular-nums text-(--g-muted)">
          <span>10</span>
          <span>50</span>
        </div>
      </div>

      <PlayButton
        isAuthed={isAuthed}
        canPlay={canSpin}
        busy={isSpinning}
        onPlay={spin}
        label={`Spin Wheel · ${segments} seg`}
        busyLabel="Spinning…"
      />

      <FormNote insufficient={isAuthed && betInput > balance} error={error} />
    </>
  );
}
