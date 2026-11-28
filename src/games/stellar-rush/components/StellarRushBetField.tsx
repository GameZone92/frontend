import { useState } from 'react';

import { GameButton, GameInput, QUICK_AMOUNTS } from '../../core';

interface StellarRushBetFieldProps {
  value: number;
  onChange: (amount: number) => void;
  /** Wallet balance. Typed values, 2× and the quick chips are all capped at it (Infinity = no cap). */
  max: number;
  disabled?: boolean;
}

/**
 * Same look as the core BetAmountField, but the bet can never go above the wallet. A game-local
 * copy so the shared field used by every other game stays untouched. When a typed amount is
 * capped, the text snaps to the cap too (the core field's text only follows value changes, so
 * typing over the cap while the bet already sits at it would leave the old text showing).
 */
export function StellarRushBetField({ value, onChange, max, disabled }: StellarRushBetFieldProps) {
  // Floor to cents: the store rounds bets to cents, and rounding up could land above the wallet.
  const limit = Math.max(0, Math.floor(max * 100) / 100);
  const cap = (n: number) => Math.min(n, limit);

  const [text, setText] = useState(String(value));
  const [prev, setPrev] = useState(value);
  if (prev !== value) {
    setPrev(value);
    setText(String(value));
  }

  const onText = (v: string) => {
    const n = Number(v);
    if (!Number.isFinite(n) || n < 0) {
      setText(v);
      return;
    }
    const capped = cap(n);
    setText(capped < n ? String(capped) : v);
    onChange(capped);
  };

  return (
    <div className="flex flex-col gap-2">
      <GameInput
        label="Bet amount"
        type="number"
        min={0}
        max={Number.isFinite(limit) ? limit : undefined}
        step={1}
        inputMode="decimal"
        value={text}
        onChange={(e) => onText(e.target.value)}
        disabled={disabled}
        prefix={<span className="font-bold text-(--g-success)">$</span>}
        suffix={
          <>
            <GameButton
              variant="adjust"
              size="adjust"
              disabled={disabled || value <= 0}
              onClick={() => onChange(value / 2)}
              aria-label="Halve bet"
              title="½"
            >
              ½
            </GameButton>
            <GameButton
              variant="adjust"
              size="adjust"
              disabled={disabled || value >= limit}
              onClick={() => onChange(cap(value * 2))}
              aria-label="Double bet"
              title="2×"
            >
              2×
            </GameButton>
          </>
        }
      />
      <div
        className="grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${QUICK_AMOUNTS.length}, minmax(0, 1fr))` }}
      >
        {QUICK_AMOUNTS.map((q) => (
          <GameButton
            key={q}
            variant="chip"
            size="sm"
            disabled={disabled}
            onClick={() => onChange(cap(q))}
          >
            ${q}
          </GameButton>
        ))}
      </div>
    </div>
  );
}
