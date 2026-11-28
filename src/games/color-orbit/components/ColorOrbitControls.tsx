import {
  FormNote,
  FrameControls,
  GameButton,
  GameInput,
  PlayButton,
  formatMoney,
  useGameAuthed,
  useGameBalance,
  useNumberText,
} from '../../core';
import { useColorOrbitStore } from '../store/colorOrbitStore';
import type { ColorOrbitColor } from '../types';
import { COLORS, COLOR_LABEL, MULTIPLIER } from '../utils/colorOrbit';
import { BeadDot } from './OrbitRing';

/** What one color stakes, with its multiplier and ½ / 2× adjusters. */
function StakeField({ color, balance, disabled }: { color: ColorOrbitColor; balance: number; disabled: boolean }) {
  const stake = useColorOrbitStore((s) => s.bets[color]);
  const totalStake = useColorOrbitStore((s) => s.totalStake);
  const setStake = useColorOrbitStore((s) => s.setStake);
  const [text, onText] = useNumberText(stake, (v) => setStake(color, v));

  return (
    <GameInput
      aria-label={`Stake on ${COLOR_LABEL[color]}`}
      type="number"
      min={0}
      step={1}
      inputMode="decimal"
      value={text}
      onChange={(e) => onText(e.target.value)}
      disabled={disabled}
      prefix={
        <span
          className="flex w-14 shrink-0 items-center gap-1.5 text-(length:--g-text-xs) font-bold text-(--g-fg) tabular-nums [line-height:var(--tw-leading,var(--g-lh-xs))]"
          title={COLOR_LABEL[color]}
        >
          <BeadDot color={color} />
          {MULTIPLIER[color]}×
        </span>
      }
      suffix={
        <>
          <GameButton
            variant="adjust"
            size="adjust"
            disabled={disabled || stake <= 0}
            onClick={() => setStake(color, stake / 2)}
            aria-label={`Halve the stake on ${COLOR_LABEL[color]}`}
            title="½"
          >
            ½
          </GameButton>
          <GameButton
            variant="adjust"
            size="adjust"
            disabled={disabled || stake <= 0 || totalStake + stake > balance}
            onClick={() => setStake(color, stake * 2)}
            aria-label={`Double the stake on ${COLOR_LABEL[color]}`}
            title="2×"
          >
            2×
          </GameButton>
        </>
      }
    />
  );
}

/** The controls column: a stake per color, and the Bet button. */
export function ColorOrbitControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();
  const totalStake = useColorOrbitStore((s) => s.totalStake);
  const clearBets = useColorOrbitStore((s) => s.clearBets);
  const status = useColorOrbitStore((s) => s.status);
  const bet = useColorOrbitStore((s) => s.bet);
  const error = useColorOrbitStore((s) => s.error);

  const busy = status !== 'idle';
  const insufficient = isAuthed && totalStake > balance;
  const canPlay = totalStake > 0 && !insufficient;

  return (
    <FrameControls>
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-(length:--g-text-xs) font-semibold text-(--g-muted) [line-height:var(--tw-leading,var(--g-lh-xs))]">
            Stakes
          </span>
          <GameButton
            variant="plain"
            size="none"
            onClick={clearBets}
            disabled={busy || totalStake <= 0}
            className="text-(length:--g-text-xs) font-semibold text-(--g-accent) disabled:opacity-40 [line-height:var(--tw-leading,var(--g-lh-xs))]"
          >
            Clear
          </GameButton>
        </div>
        {COLORS.map((color) => (
          <StakeField key={color} color={color} balance={balance} disabled={busy} />
        ))}
      </div>

      <PlayButton
        isAuthed={isAuthed}
        canPlay={canPlay}
        busy={busy}
        onPlay={bet}
        label={totalStake > 0 ? `Bet · $${formatMoney(totalStake)}` : 'Bet'}
        busyLabel="Spinning…"
      />

      <FormNote insufficient={insufficient} error={error} />
    </FrameControls>
  );
}
