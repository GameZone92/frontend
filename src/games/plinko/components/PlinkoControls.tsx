import {
  BetAmountField,
  FormNote,
  GameSegmented,
  GameSlider,
  PlayButton,
  formatMoney,
  useGameAuthed,
  useGameBalance,
} from '../../core';
import { usePlinkoStore } from '../store/plinkoStore';
import type { PlinkoRisk } from '../types';
import { MAX_ROWS, MIN_ROWS, riskLabel } from '../utils/plinko';

const RISK_OPTIONS: { value: PlinkoRisk; label: string }[] = (
  ['low', 'medium', 'high'] as const
).map((r) => ({ value: r, label: riskLabel(r) }));

export function PlinkoControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();
  const activeBalls = usePlinkoStore((s) => s.activeBalls);
  const betInput = usePlinkoStore((s) => s.betInput);
  const setBetInput = usePlinkoStore((s) => s.setBetInput);
  const rows = usePlinkoStore((s) => s.rows);
  const setRows = usePlinkoStore((s) => s.setRows);
  const risk = usePlinkoStore((s) => s.risk);
  const setRisk = usePlinkoStore((s) => s.setRisk);
  const drop = usePlinkoStore((s) => s.drop);

  const error = usePlinkoStore((s) => s.error);

  const insufficient = isAuthed && betInput > balance;
  const inFlight = activeBalls > 0;

  return (
    <>
      <BetAmountField value={betInput} onChange={setBetInput} balance={balance} />

      <GameSegmented
        label="Risk"
        aria-label="Risk"
        options={RISK_OPTIONS}
        value={risk}
        onChange={setRisk}
        disabled={inFlight}
      />

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3 text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold text-(--g-muted)">
          <span>Rows</span>
          <span className="text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))] font-bold tabular-nums text-(--g-fg)">{rows}</span>
        </div>
        <GameSlider
          min={MIN_ROWS}
          max={MAX_ROWS}
          step={1}
          value={rows}
          disabled={inFlight}
          onChange={(e) => setRows(Number(e.target.value))}
          aria-label="Plinko rows"
        />
        <div className="flex justify-between text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold tabular-nums text-(--g-muted)">
          <span>{MIN_ROWS}</span>
          <span>{MAX_ROWS}</span>
        </div>
      </div>

      <PlayButton
        isAuthed={isAuthed}
        canPlay={!insufficient}
        onPlay={drop}
        label={`Drop Ball · $${formatMoney(betInput)}`}
      />

      <FormNote insufficient={insufficient} error={error} />
    </>
  );
}
