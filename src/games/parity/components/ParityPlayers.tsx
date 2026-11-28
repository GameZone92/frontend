import { useMemo } from 'react';
import { formatMoney, cn } from '../../core';
import { useParityStore } from '../store/parityStore';
import type { ParityBetType, ParityTableBet } from '../types';
import { ParityBetBadge } from './ParityBetBadge';

function renderSelectBadge(betType: ParityBetType) {
  return <ParityBetBadge betType={betType} size="md" />;
}

function MascotGraphic() {
  return (
    <div className="flex flex-1 flex-col items-center justify-between py-6 select-none">
      <div className="flex flex-1 flex-col items-center justify-center gap-3">
        {/* Crocodile Mascot Illustration matching Hash.game */}
        <svg
          viewBox="0 0 180 160"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="size-36 opacity-85"
        >
          {/* Ground shadow */}
          <ellipse cx="90" cy="142" rx="60" ry="8" fill="#0f172a" fillOpacity="0.5" />

          {/* Small bistro stool / cocktail table on the left */}
          <ellipse cx="48" cy="88" rx="14" ry="4" fill="#334155" />
          <path d="M47 88 L47 138" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
          <path d="M40 138 Q 48 136 56 138" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="48" cy="138" rx="10" ry="2.5" fill="#1e293b" />

          {/* Floating subtle ambient bubbles/specks */}
          <circle cx="36" cy="62" r="2.5" fill="#475569" fillOpacity="0.4" />
          <circle cx="28" cy="74" r="1.5" fill="#475569" fillOpacity="0.3" />
          <circle cx="140" cy="52" r="2" fill="#475569" fillOpacity="0.3" />

          {/* Crocodile Body */}
          {/* Tail */}
          <path
            d="M125 120 C 145 125, 155 110, 148 102 C 140 96, 130 108, 120 112 Z"
            fill="#374151"
          />

          {/* Back spines / ridges */}
          <path d="M116 78 L 122 75 L 120 83 Z" fill="#1f2937" />
          <path d="M120 88 L 126 86 L 123 93 Z" fill="#1f2937" />
          <path d="M122 98 L 128 97 L 124 104 Z" fill="#1f2937" />

          {/* Main body & torso */}
          <path
            d="M85 70 C 65 70, 68 115, 75 135 C 85 142, 120 142, 125 130 C 130 115, 125 80, 105 70 Z"
            fill="#374151"
          />

          {/* Belly lighter shading */}
          <path
            d="M82 85 C 75 95, 76 118, 80 132 C 88 136, 102 136, 105 130 C 95 120, 92 95, 88 85 Z"
            fill="#475569"
            fillOpacity="0.5"
          />

          {/* Head & Snout */}
          <path
            d="M85 68 C 65 68, 55 58, 48 64 C 42 70, 48 80, 58 84 C 72 88, 88 86, 92 78 Z"
            fill="#374151"
          />

          {/* Snout nostrils */}
          <circle cx="47" cy="67" r="1.5" fill="#1e293b" />
          <circle cx="51" cy="65" r="1.5" fill="#1e293b" />

          {/* Friendly mouth line */}
          <path
            d="M52 74 Q 60 78 70 73"
            stroke="#1f2937"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Cute cartoon eyes (white oval with black pupils looking upwards) */}
          {/* Left Eye */}
          <ellipse cx="74" cy="52" rx="7.5" ry="10" fill="#f8fafc" stroke="#1f2937" strokeWidth="1.5" />
          <circle cx="72" cy="49" r="4" fill="#0f172a" />
          <circle cx="73.5" cy="47.5" r="1.5" fill="#ffffff" />

          {/* Right Eye */}
          <ellipse cx="88" cy="53" rx="7.5" ry="10" fill="#f8fafc" stroke="#1f2937" strokeWidth="1.5" />
          <circle cx="86" cy="50" r="4" fill="#0f172a" />
          <circle cx="87.5" cy="48.5" r="1.5" fill="#ffffff" />

          {/* Hand resting thoughtfully under chin */}
          <path
            d="M62 82 C 60 88, 66 94, 72 90 C 74 86, 70 82, 66 80 Z"
            fill="#374151"
          />
          <path
            d="M60 84 Q 56 86 54 88"
            stroke="#1f2937"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          {/* Foot */}
          <path
            d="M80 135 C 72 136, 70 142, 78 142 C 86 142, 88 138, 86 135 Z"
            fill="#1f2937"
          />
          <path
            d="M108 134 C 104 136, 102 142, 112 142 C 120 142, 120 136, 116 134 Z"
            fill="#1f2937"
          />
        </svg>

        <span className="text-xs font-semibold text-(--g-muted)">
          Stay tuned—something's coming!
        </span>
      </div>

      {/* Show More Button matching Hash.game */}
      <button
        type="button"
        className="rounded-lg border border-white/10 bg-[#212527] px-6 py-2 text-xs font-bold text-slate-300 hover:bg-white/10 hover:text-white transition-all shadow-sm active:scale-98"
      >
        Show More
      </button>
    </div>
  );
}

export function ParityPlayers() {
  const tableBets = useParityStore((s) => s.tableBets);
  const status = useParityStore((s) => s.status);

  const totalAmount = useMemo(() => {
    return Math.round(tableBets.reduce((acc, b) => acc + b.amount, 0) * 100) / 100;
  }, [tableBets]);

  const uniquePlayerCount = useMemo(() => {
    const ids = new Set(tableBets.map((b) => b.userId));
    return ids.size;
  }, [tableBets]);

  return (
    <aside className="g-plate flex min-h-[360px] min-w-0 flex-col rounded-2xl border border-(--g-border) bg-(--g-surface) p-3 shadow-lg">
      {/* Header */}
      <div className="flex h-10 items-center justify-between border-b border-(--g-border) pb-2">
        <div className="flex items-center gap-2">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
          </span>
          <span className="text-sm font-black text-white">
            {uniquePlayerCount} {uniquePlayerCount <= 1 ? 'Player' : 'Players'}
          </span>
        </div>

        <div className="flex items-center gap-1 font-mono text-sm font-black text-amber-400">
          <span>${formatMoney(totalAmount)}</span>
        </div>
      </div>

      {/* Table Header */}
      <div className="grid grid-cols-[1.2fr_0.6fr_1fr_0.8fr] gap-2 px-1 py-2 text-[11px] font-bold uppercase tracking-wider text-(--g-muted)">
        <span>User</span>
        <span className="text-center">Select</span>
        <span className="text-right">Bet Amount</span>
        <span className="text-right">Profit</span>
      </div>

      {/* Bets Rows */}
      {tableBets.length === 0 ? (
        <MascotGraphic />
      ) : (
        <div className="flex flex-1 flex-col gap-1.5 overflow-y-auto pr-0.5 scrollbar-thin">
          {tableBets.map((bet: ParityTableBet) => {
            const isSettled = status === 'settled' && bet.payout !== null;
            const netProfit = isSettled && bet.payout !== null ? bet.payout - bet.amount : 0;

            return (
              <div
                key={bet.id}
                className={cn(
                  'grid grid-cols-[1.2fr_0.6fr_1fr_0.8fr] items-center gap-2 rounded-xl px-2 py-2 text-xs transition-colors',
                  bet.isYou
                    ? 'border border-purple-500/30 bg-purple-500/10'
                    : 'border border-transparent bg-(--g-surface-2)/60 hover:bg-(--g-surface-2)',
                )}
              >
                {/* User */}
                <div className="flex min-w-0 items-center gap-2">
                  <div
                    className={cn(
                      'flex size-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white',
                      bet.isYou
                        ? 'bg-purple-600 shadow-sm'
                        : 'bg-slate-700',
                    )}
                  >
                    {bet.name[0]?.toUpperCase() ?? 'U'}
                  </div>
                  <span
                    className={cn(
                      'truncate font-semibold',
                      bet.isYou ? 'font-bold text-purple-300' : 'text-slate-200',
                    )}
                  >
                    {bet.isYou ? 'You' : bet.name}
                  </span>
                </div>

                {/* Select Badge */}
                <div className="flex justify-center">
                  {renderSelectBadge(bet.betType)}
                </div>

                {/* Bet Amount */}
                <div className="text-right font-mono font-bold text-white">
                  ${formatMoney(bet.amount)}
                </div>

                {/* Profit */}
                <div className="text-right font-mono font-bold">
                  {!isSettled ? (
                    <span className="text-rose-400">Betting</span>
                  ) : netProfit > 0 ? (
                    <span className="text-emerald-400">+${formatMoney(netProfit)}</span>
                  ) : (
                    <span className="text-rose-400">-${formatMoney(bet.amount)}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </aside>
  );
}

