import {
  BetAmountField,
  FormNote,
  GameButton,
  GameInput,
  GameSlider,
  PlayButton,
  ProfitOnWinField,
  useGameAuthed,
  useGameBalance,
  useNumberText,
} from '../../core';
import { useLimboStore } from '../store/limboStore';
import {
  MIN_TARGET,
  SLIDER_STEPS,
  TARGET_STEP,
  clampTarget,
  scaleToTarget,
  targetToScale,
} from '../utils/limbo';

const TARGET_PRESETS = [1.5, 2, 5, 10, 25, 100];

export function LimboControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();
  const status = useLimboStore((s) => s.status);
  const error = useLimboStore((s) => s.error);
  const betInput = useLimboStore((s) => s.betInput);
  const setBetInput = useLimboStore((s) => s.setBetInput);
  const target = useLimboStore((s) => s.target);
  const setTarget = useLimboStore((s) => s.setTarget);
  const rollLimbo = useLimboStore((s) => s.rollLimbo);

  const [targetText, onTargetText] = useNumberText(target, (n) => setTarget(clampTarget(n)), {
    format: (n) => n.toFixed(2),
    accept: Number.isFinite,
  });

  const isRolling = status === 'rolling';
  const canRoll = !isRolling && betInput > 0 && betInput <= balance;

  return (
    <>
      <BetAmountField
        value={betInput}
        onChange={setBetInput}
        balance={balance}
        disabled={isRolling}
      />

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <span className="text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold text-(--g-muted)">Target</span>
          <GameInput
            variant="compact"
            type="number"
            min={MIN_TARGET}
            step={TARGET_STEP}
            inputMode="decimal"
            value={targetText}
            onChange={(e) => onTargetText(e.target.value)}
            disabled={isRolling}
            aria-label="Target multiplier"
            suffix={<span className="text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] text-(--g-muted)">×</span>}
            wrapperClassName="w-24"
            className="text-right"
          />
        </div>
        {/* Same log scale as the stage gauge (1x – 1000x), so the two agree and
            every preset below visibly moves the thumb. */}
        <GameSlider
          min={0}
          max={SLIDER_STEPS}
          step={1}
          value={Math.round(targetToScale(target) * SLIDER_STEPS)}
          onChange={(e) => setTarget(scaleToTarget(Number(e.target.value) / SLIDER_STEPS))}
          disabled={isRolling}
          aria-label="Target multiplier"
          aria-valuetext={`${target.toFixed(2)}x`}
        />
        <div className="grid grid-cols-6 gap-1.5">
          {TARGET_PRESETS.map((p) => (
            <GameButton
              key={p}
              variant="chip"
              size="none"
              aria-pressed={target === p}
              disabled={isRolling}
              onClick={() => setTarget(p)}
              title={`${p}x`}
              className="h-8 px-1 text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))]"
            >
              {p}×
            </GameButton>
          ))}
        </div>
      </div>

      <ProfitOnWinField
        profit={betInput * target - betInput}
        labelAside={`${target.toFixed(2)}x`}
      />

      <PlayButton
        isAuthed={isAuthed}
        canPlay={canRoll}
        busy={isRolling}
        onPlay={rollLimbo}
        label={`Roll Limbo · ${target.toFixed(2)}x`}
        busyLabel="Rolling…"
      />

      <FormNote insufficient={isAuthed && betInput > balance} error={error} />
    </>
  );
}
