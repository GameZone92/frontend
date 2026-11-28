import { memo } from 'react';

/** The game's credit token: a small green coin with a "$", shown next to payout amounts. */
// Memoised: it sits inside the payout counters, which re-render on every frame while they count up.
export const TokenIcon = memo(function TokenIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className ?? 'ss-token'} aria-hidden focusable="false">
      <circle cx="10" cy="10" r="9.25" fill="#22c55e" stroke="#0b3d1f" strokeWidth="1.5" />
      <circle cx="10" cy="10" r="6.6" fill="none" stroke="#86efac" strokeWidth="1" opacity="0.7" />
      <text x="10" y="14.1" textAnchor="middle" fontFamily="'Nunito Sans', 'Arial Black', system-ui, sans-serif" fontWeight="900" fontSize="11" fill="#ffffff">
        $
      </text>
    </svg>
  );
});
