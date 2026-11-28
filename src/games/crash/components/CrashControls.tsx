import { useEffect, useRef, useState } from 'react';
import {
  BetAmountField,
  FormNote,
  GameInput,
  GameToggle,
  PlayButton,
  formatMoney,
  formatMultiplier,
  useGameAuthed,
  useGameBalance,
} from '../../core';
import { useCrashStore } from '../store/crashStore';

export function CrashControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();
  const betInput = useCrashStore((s) => s.betInput);
  const setBetInput = useCrashStore((s) => s.setBetInput);
  const status = useCrashStore((s) => s.status);
  const activeBet = useCrashStore((s) => s.activeBet);
  const cashedOutAt = useCrashStore((s) => s.cashedOutAt);
  const placeBet = useCrashStore((s) => s.placeBet);
  const cashOut = useCrashStore((s) => s.cashOut);
  const autoBet = useCrashStore((s) => s.autoBet);
  const toggleAutoBet = useCrashStore((s) => s.toggleAutoBet);
  const autoCashout = useCrashStore((s) => s.autoCashout);
  const setAutoCashout = useCrashStore((s) => s.setAutoCashout);

  const [autoText, setAutoText] = useState(
    autoCashout != null ? String(autoCashout) : '',
  );

  // Live cash-out label: updated every frame without re-rendering.
  const liveMultiplierRef = useRef<HTMLSpanElement | null>(null);
  const livePayoutRef = useRef<HTMLSpanElement | null>(null);
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const s = useCrashStore.getState();
      const m = s.multiplier;
      const live = liveMultiplierRef.current;
      const pay = livePayoutRef.current;
      if (live) live.textContent = formatMultiplier(m);
      if (pay && s.activeBet != null) {
        pay.textContent = `$${formatMoney(s.activeBet * m)}`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const isRunning = status === 'running';
  const canCashOut = isRunning && activeBet != null && cashedOutAt == null;
  const canPlaceBet =
    (status === 'idle' || status === 'countdown') &&
    activeBet == null &&
    betInput > 0 &&
    betInput <= balance;

  const onAutoTextChange = (v: string) => {
    setAutoText(v);
    if (v.trim() === '') {
      setAutoCashout(null);
      return;
    }
    const n = Number(v);
    if (Number.isFinite(n)) setAutoCashout(n);
  };

  const betLabel =
    activeBet != null
      ? status === 'countdown'
        ? 'Bet placed — waiting'
        : status === 'running'
          ? cashedOutAt != null
            ? `Cashed @ ${formatMultiplier(cashedOutAt)}`
            : 'Riding…'
          : 'Bet placed'
      : status === 'running'
        ? 'Round in progress'
        : `Bet $${formatMoney(betInput)}`;

  return (
    <>
      <BetAmountField
        value={betInput}
        onChange={setBetInput}
        balance={balance}
        disabled={activeBet != null}
      />

      {/* The auto cash-out target is always visible (it defaults to 2.00x and applies to manual bets too). */}
      <div className="flex items-center justify-between gap-3">
        <span className="text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold text-(--g-muted)">Auto cash-out</span>
        <GameInput
          variant="compact"
          type="number"
          min={1.01}
          step={0.1}
          inputMode="decimal"
          placeholder="off"
          value={autoText}
          onChange={(e) => onAutoTextChange(e.target.value)}
          disabled={activeBet != null}
          aria-label="Auto cash-out"
          suffix={<span className="text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] text-(--g-muted)">×</span>}
          wrapperClassName="w-28"
          className="text-right"
        />
      </div>

      <GameToggle
        labelFirst
        label={<span className="text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold text-(--g-muted)">Auto-bet</span>}
        checked={autoBet}
        onCheckedChange={toggleAutoBet}
      />


      {canCashOut ? (
        <PlayButton
          variant="cashout"
          isAuthed={isAuthed}
          canPlay
          onPlay={cashOut}
          label={
            <span className="flex w-full items-center justify-between gap-3">
              <span className="flex items-center gap-2">
                Cash Out
                <span ref={livePayoutRef} className="tabular-nums">
                  ${formatMoney(activeBet ?? 0)}
                </span>
              </span>
              <span ref={liveMultiplierRef} className="tabular-nums">
                {formatMultiplier(1)}
              </span>
            </span>
          }
        />
      ) : (
        <PlayButton
          isAuthed={isAuthed}
          canPlay={canPlaceBet}
          onPlay={placeBet}
          label={betLabel}
        />
      )}

      <FormNote insufficient={isAuthed && betInput > balance} />
    </>
  );
}
