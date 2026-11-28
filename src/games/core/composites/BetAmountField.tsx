import type { ReactNode } from 'react';

import { useNumberText } from '../hooks/useBetInput';
import { cn } from '../lib/cn';
import { formatMoney } from '../utils/format';
import { GameButton } from '../ui/GameButton';
import { GameInput } from '../ui/GameInput';

// eslint-disable-next-line react-refresh/only-export-components
export const QUICK_AMOUNTS = [5, 10, 50, 100] as const;

export interface BetAmountFieldProps {
  value: number;
  onChange: (amount: number) => void;
  /** Spendable balance; 2× is capped at it and disabled above it. */
  balance: number;
  disabled?: boolean;
  label?: ReactNode;
  /** Quick-amount chips; pass `[]` to hide. */
  quickAmounts?: ReadonlyArray<number>;
  /** Show the balance on the right of the label row (default true). */
  showBalance?: boolean;
  className?: string;
}

/** Bet amount input with ½ / 2× adjusters and quick-amount chips. */
export function BetAmountField({
  value,
  onChange,
  balance,
  disabled,
  label = 'Bet amount',
  quickAmounts = QUICK_AMOUNTS,
  showBalance = false,
  className,
}: BetAmountFieldProps) {
  const [text, onText] = useNumberText(value, onChange);

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <GameInput
        label={label}
        labelAside={showBalance ? `$${formatMoney(balance)}` : undefined}
        type="number"
        min={0}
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
              disabled={disabled || value * 2 > balance}
              onClick={() => onChange(Math.min(balance, value * 2))}
              aria-label="Double bet"
              title="2×"
            >
              2×
            </GameButton>
          </>
        }
      />
      {quickAmounts.length > 0 ? (
        <div
          className="grid gap-1.5"
          style={{ gridTemplateColumns: `repeat(${quickAmounts.length}, minmax(0, 1fr))` }}
        >
          {quickAmounts.map((q) => (
            <GameButton
              key={q}
              variant="chip"
              size="sm"
              disabled={disabled}
              onClick={() => onChange(q)}
            >
              ${q}
            </GameButton>
          ))}
        </div>
      ) : null}
    </div>
  );
}
