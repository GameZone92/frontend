import {
  BetAmountField,
  FormNote,
  GameButton,
  GameSegmented,
  PlayButton,
  ShuffleIcon,
  TrashIcon,
  formatMoney,
  useGameAuthed,
  useGameBalance,
} from '../../core';
import { useKenoStore } from '../store/kenoStore';
import type { KenoRisk } from '../types';
import { MAX_PICKS } from '../utils/keno';

const RISK_OPTIONS: { value: KenoRisk; label: string; title: string }[] = [
  { value: 'low', label: 'Low', title: 'Frequent small wins' },
  { value: 'medium', label: 'Med', title: 'Balanced' },
  { value: 'high', label: 'High', title: 'Rare jackpots' },
];

export function KenoControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();
  const status = useKenoStore((s) => s.status);
  const betInput = useKenoStore((s) => s.betInput);
  const setBetInput = useKenoStore((s) => s.setBetInput);
  const risk = useKenoStore((s) => s.risk);
  const setRisk = useKenoStore((s) => s.setRisk);
  const picks = useKenoStore((s) => s.picks);
  const clearPicks = useKenoStore((s) => s.clearPicks);
  const autoPick = useKenoStore((s) => s.autoPick);
  const startDraw = useKenoStore((s) => s.startDraw);

  const isDrawing = status === 'drawing';
  const canStart = !isDrawing && betInput > 0 && betInput <= balance && picks.length > 0;

  return (
    <>
      <BetAmountField
        value={betInput}
        onChange={setBetInput}
        balance={balance}
        disabled={isDrawing}
      />

      <GameSegmented
        label="Risk"
        aria-label="Risk"
        options={RISK_OPTIONS}
        value={risk}
        onChange={setRisk}
        disabled={isDrawing}
      />

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <span className="text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold text-(--g-muted)">Picks</span>
          <span className="text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))] font-bold tabular-nums text-(--g-fg)">
            {picks.length}/{MAX_PICKS}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <GameButton
            variant="secondary"
            size="md"
            disabled={isDrawing || picks.length >= MAX_PICKS}
            onClick={() => autoPick()}
            title="Fill picks to 10 random numbers"
          >
            <ShuffleIcon />
            Auto-Pick
          </GameButton>
          <GameButton
            variant="secondary"
            size="md"
            disabled={isDrawing || picks.length === 0}
            onClick={clearPicks}
          >
            <TrashIcon />
            Clear
          </GameButton>
        </div>
      </div>

      <PlayButton
        isAuthed={isAuthed}
        canPlay={canStart}
        busy={isDrawing}
        onPlay={startDraw}
        label={picks.length === 0 ? 'Pick numbers to draw' : `Draw · $${formatMoney(betInput)}`}
        busyLabel="Drawing…"
      />

      <FormNote insufficient={isAuthed && betInput > balance} />
    </>
  );
}
