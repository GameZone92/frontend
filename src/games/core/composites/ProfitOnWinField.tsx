import type { ReactNode } from 'react';

import { formatMoney } from '../utils/format';
import { GameInput } from '../ui/GameInput';

export interface ProfitOnWinFieldProps {
  /** Profit (payout − stake) if the round wins. */
  profit: number;
  label?: ReactNode;
  labelAside?: ReactNode;
}

/** Read-only "Profit on Win" field (Shuffle Originals). */
export function ProfitOnWinField({ profit, label = 'Profit on win', labelAside }: ProfitOnWinFieldProps) {
  return (
    <GameInput
      variant="readonly"
      label={label}
      labelAside={labelAside}
      readOnly
      tabIndex={-1}
      value={formatMoney(Math.max(0, profit))}
      prefix={<span className="font-bold text-(--g-success)">$</span>}
    />
  );
}
