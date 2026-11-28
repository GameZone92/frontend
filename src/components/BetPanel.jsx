import { round2 } from '../lib/fair';
import { useWallet } from '../context/WalletContext';

/** Shared bet-amount control used by every game's side panel. */
export function BetAmount({ value, onChange, disabled }) {
  const { balance } = useWallet();
  const set = (n) => onChange(Math.max(0, round2(Math.min(n, 10000))));

  return (
    <label className="field">
      <span className="field__label">
        Bet amount <span className="muted">Balance {balance.toFixed(2)}</span>
      </span>
      <div className="amount">
        <input
          type="number"
          min="0"
          step="0.1"
          inputMode="decimal"
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
          onBlur={() => set(Number(value) || 0)}
        />
        <button type="button" disabled={disabled} onClick={() => set((Number(value) || 0) / 2)}>½</button>
        <button type="button" disabled={disabled} onClick={() => set((Number(value) || 0) * 2)}>2×</button>
        <button type="button" disabled={disabled} onClick={() => set(Math.floor(balance * 100) / 100)}>Max</button>
      </div>
    </label>
  );
}

export function Stat({ label, value, tone }) {
  return (
    <div className={`stat ${tone ? `stat--${tone}` : ''}`}>
      <span>{label}</span>
      <b className="mono">{value}</b>
    </div>
  );
}
