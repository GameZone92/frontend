import {
  BetAmountField,
  FormNote,
  GameButton,
  GameInput,
  GameSlider,
  PlayButton,
  ProfitOnWinField,
  formatMoney,
  useGameAuthed,
  useGameBalance,
  useNumberText,
} from '../../core';
import { useDrillStore } from '../store/drillStore';
import {
  MIN_TARGET,
  MAX_TARGET,
  SLIDER_MAX,
  TARGET_PRESETS,
  TARGET_STEP,
  clampTarget,
  DRILLS_CONFIG,
  DRILL_IDS,
} from '../utils/drill';

export function DrillControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();

  const betInput = useDrillStore((s) => s.betInput);
  const setBetInput = useDrillStore((s) => s.setBetInput);
  const target = useDrillStore((s) => s.target);
  const setTarget = useDrillStore((s) => s.setTarget);
  const chosenDrill = useDrillStore((s) => s.chosenDrill);
  const setChosenDrill = useDrillStore((s) => s.setChosenDrill);
  const turbo = useDrillStore((s) => s.turbo);
  const toggleTurbo = useDrillStore((s) => s.toggleTurbo);
  const status = useDrillStore((s) => s.status);
  const isRequesting = useDrillStore((s) => s.isRequesting);
  const error = useDrillStore((s) => s.error);
  const clearError = useDrillStore((s) => s.clearError);
  const startDrilling = useDrillStore((s) => s.startDrilling);

  const isBusy = status === 'drilling' || isRequesting;
  const canPlay = !isBusy && betInput > 0 && betInput <= balance;

  const [targetText, onTargetText] = useNumberText(
    target,
    (n) => setTarget(clampTarget(n)),
    {
      format: (n) => n.toFixed(2),
      accept: Number.isFinite,
    },
  );

  const profit = Math.max(0, betInput * target - betInput);

  return (
    <div className="flex w-full flex-col gap-4">
      {/* Bet Amount Input with Quick Buttons & Balance Checks */}
      <BetAmountField
        value={betInput}
        onChange={(v) => {
          clearError();
          setBetInput(v);
        }}
        balance={balance}
        disabled={isBusy}
      />

      {/* Target Multiplier Configuration (matching Limbo and screenshot) */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <span className="text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold text-(--g-muted)">
            Target
          </span>
          <GameInput
            variant="compact"
            type="number"
            min={MIN_TARGET}
            max={MAX_TARGET}
            step={TARGET_STEP}
            inputMode="decimal"
            value={targetText}
            onChange={(e) => onTargetText(e.target.value)}
            disabled={isBusy}
            aria-label="Target multiplier"
            suffix={
              <span className="text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] text-(--g-muted)">
                ×
              </span>
            }
            wrapperClassName="w-24"
            className="text-right font-bold"
          />
        </div>
        <GameSlider
          min={MIN_TARGET}
          max={SLIDER_MAX}
          step={TARGET_STEP}
          value={Math.min(target, SLIDER_MAX)}
          onChange={(e) => setTarget(Number(e.target.value))}
          disabled={isBusy}
          aria-label="Target multiplier"
        />
        <div className="grid grid-cols-6 gap-1.5">
          {TARGET_PRESETS.map((p) => (
            <GameButton
              key={p}
              variant="chip"
              size="none"
              aria-pressed={target === p}
              disabled={isBusy}
              onClick={() => setTarget(p)}
              title={`${p}x`}
              className="h-8 px-1 text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))]"
            >
              {p}×
            </GameButton>
          ))}
        </div>
      </div>

      {/* Drill Selection Cards */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold text-(--g-muted)">
          <span>Pick Drill Machine</span>
          <span className="text-[11px] text-white/50">3 Paths</span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {DRILL_IDS.map((id) => {
            const config = DRILLS_CONFIG[id];
            const isSelected = chosenDrill === id;

            return (
              <button
                key={id}
                type="button"
                disabled={isBusy}
                onClick={() => setChosenDrill(id)}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl border p-2 transition-all cursor-pointer ${
                  isSelected
                    ? `${config.borderClass} ${config.bgClass} shadow-[0_0_12px_${config.glowColor}] ring-1 ring-white/30 scale-[1.02]`
                    : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10 opacity-70'
                }`}
              >
                <span className="text-lg" style={{ color: config.color }}>
                  {config.symbol}
                </span>
                <span className="text-xs font-bold text-white tracking-tight">
                  {config.name}
                </span>
                {isSelected ? (
                  <span
                    className="rounded-full px-1.5 py-0.2 text-[9px] font-black uppercase tracking-wider"
                    style={{ backgroundColor: config.color, color: '#090d16' }}
                  >
                    Active
                  </span>
                ) : (
                  <span className="text-[9px] text-white/40">Select</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Turbo Draw Toggle (Matching Snakes / Stake Turbo) */}
      <div className="flex items-center justify-between rounded-(--g-radius) border border-white/10 bg-white/5 px-3 py-2">
        <span className="text-xs font-medium text-white/70">Turbo Draw</span>
        <button
          type="button"
          onClick={toggleTurbo}
          disabled={isBusy}
          className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
            turbo
              ? 'bg-[#f9c230] text-slate-950 shadow-[0_0_10px_rgba(249,194,48,0.5)]'
              : 'bg-white/10 text-white/60 hover:text-white'
          }`}
        >
          ⚡ {turbo ? 'ON' : 'OFF'}
        </button>
      </div>

      {/* Profit on Win calculation */}
      <ProfitOnWinField
        profit={profit}
        labelAside={`${target.toFixed(2)}x`}
      />

      {/* Primary Action Bet Button */}
      <div className="pt-1">
        <PlayButton
          isAuthed={isAuthed}
          canPlay={canPlay}
          busy={isBusy}
          busyLabel="Drilling Deep..."
          onPlay={startDrilling}
          label={`Place Bet · $${formatMoney(betInput)}`}
        />
      </div>

      <FormNote insufficient={isAuthed && betInput > balance} error={error} />

      {/* Footnote */}
      <span className="text-center text-[10px] text-white/30">
        Select drill · Hit target multiplier · Win up to 2,000,000x
      </span>
    </div>
  );
}
