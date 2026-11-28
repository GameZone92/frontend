import { useEffect, useState } from 'react';
import { cn, formatMoney } from '../../core';
import { useSlideStore } from '../store/slideStore';
import { formatMult } from '../utils/slide';

export function SlideLiveBets() {
  const [allBetsOpen, setAllBetsOpen] = useState(true);
  const [myBetsOpen, setMyBetsOpen] = useState(false);

  const status = useSlideStore((s) => s.status);
  const liveBets = useSlideStore((s) => s.liveBets);
  const myBets = useSlideStore((s) => s.myBets);
  const winningMultiplier = useSlideStore((s) => s.winningMultiplier);
  const addPlayerBet = useSlideStore((s) => s.addPlayerBet);

  // Periodically simulate new players joining the room ONLY during the countdown phase
  useEffect(() => {
    if (status !== 'countdown') return;
    const interval = setInterval(() => {
      addPlayerBet();
    }, 2200);

    return () => clearInterval(interval);
  }, [status, addPlayerBet]);

  const totalPool = liveBets.reduce((acc, b) => acc + (b.currency === 'INR' ? b.bet / 85 : b.bet), 0);
  const totalMyBets = myBets.reduce((acc, b) => acc + b.bet, 0);

  const isResolved = status === 'resolved';

  return (
    <div className="flex flex-col gap-2 w-full pt-1">
      {/* 1. My Bets Accordion */}
      <div className="g-plate rounded-(--g-radius-lg) bg-(--g-surface) overflow-hidden">
        <button
          type="button"
          onClick={() => setMyBetsOpen((v) => !v)}
          className="flex w-full items-center justify-between px-3 py-2.5 text-(length:--g-text-xs) font-bold text-(--g-muted) hover:text-(--g-fg) hover:bg-(--g-surface-2)/40 transition-colors"
        >
          <div className="flex items-center gap-1.5">
            <span>My Bets</span>
            <span className="rounded-full bg-(--g-surface-2) px-1.5 py-0.2 text-[10px] text-(--g-muted)">
              {myBets.length}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-(--g-muted)">
              ₮ {formatMoney(totalMyBets)}
            </span>
            <span className="text-[10px] text-(--g-muted)">
              {myBetsOpen ? '▲' : '▼'}
            </span>
          </div>
        </button>

        {myBetsOpen && (
          <div className="border-t border-(--g-border) p-2 text-xs">
            {myBets.length === 0 ? (
              <div className="py-2 text-center text-(--g-muted) text-[11px]">
                No active bets placed yet.
              </div>
            ) : (
              <div className="flex flex-col gap-1 max-h-36 overflow-y-auto no-scrollbar">
                {myBets.map((b) => {
                  const won = isResolved && winningMultiplier !== null && winningMultiplier >= b.target;
                  const lost = isResolved && winningMultiplier !== null && winningMultiplier < b.target;

                  return (
                    <div
                      key={b.id}
                      className={cn(
                        'flex items-center justify-between rounded-(--g-radius) px-2.5 py-1.5 transition-colors',
                        won
                          ? 'bg-[color-mix(in_oklab,var(--g-success)_15%,transparent)] border border-(--g-success)/50 shadow-[0_0_8px_color-mix(in_oklab,var(--g-success)_20%,transparent)]'
                          : lost
                          ? 'bg-[#ef4444]/15 border border-[#ef4444]/40 shadow-[0_0_8px_rgba(239,68,68,0.15)]'
                          : 'bg-[#fbbf24]/10 border border-[#fbbf24]/30',
                      )}
                    >
                      <span className={cn('font-bold', won ? 'text-(--g-success)' : lost ? 'text-[#ef4444]' : 'text-[#fbbf24]')}>
                        You
                      </span>
                      <span
                        className={cn(
                          'font-extrabold tabular-nums transition-colors',
                          won
                            ? 'text-(--g-success) drop-shadow-[0_0_8px_color-mix(in_oklab,var(--g-success)_60%,transparent)]'
                            : lost
                            ? 'text-[#ef4444] line-through'
                            : 'text-[#fbbf24]',
                        )}
                      >
                        {formatMult(b.target)}
                      </span>
                      <span
                        className={cn(
                          'font-bold tabular-nums',
                          won ? 'text-(--g-success)' : lost ? 'text-[#ef4444]' : 'text-(--g-fg)',
                        )}
                      >
                        {won
                          ? `+${b.currencySymbol}${formatMoney(b.bet * b.target)}`
                          : lost
                          ? `−${b.currencySymbol}${formatMoney(b.bet)}`
                          : `${b.currencySymbol}${formatMoney(b.bet)}`}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 2. All Bets / Joining Players Stream */}
      <div className="g-plate rounded-(--g-radius-lg) bg-(--g-surface) overflow-hidden">
        {/* Accordion Header */}
        <button
          type="button"
          onClick={() => setAllBetsOpen((v) => !v)}
          className="flex w-full items-center justify-between px-3 py-2.5 text-(length:--g-text-xs) font-bold text-(--g-muted) hover:text-(--g-fg) hover:bg-(--g-surface-2)/40 transition-colors"
        >
          <div className="flex items-center gap-1.5">
            <svg
              className="w-3.5 h-3.5 text-(--g-success)"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
            <span className="text-(--g-fg) font-extrabold">{liveBets.length}</span>
            <span className="text-[11px] text-(--g-muted) font-semibold">players</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-bold tabular-nums text-(--g-fg)">
              ₮ {formatMoney(totalPool)}
            </span>
            <span className="text-[10px] text-(--g-muted)">
              {allBetsOpen ? '▲' : '▼'}
            </span>
          </div>
        </button>

        {/* Joining Players List */}
        {allBetsOpen && (
          <div className="border-t border-(--g-border) p-1.5">
            <div className="flex flex-col gap-1 max-h-56 sm:max-h-64 overflow-y-auto no-scrollbar pr-0.5">
              {liveBets.map((player) => {
                const won = isResolved && winningMultiplier !== null && winningMultiplier >= player.target;
                const lost = isResolved && winningMultiplier !== null && winningMultiplier < player.target;

                return (
                  <div
                    key={player.id}
                    className={cn(
                      'flex items-center justify-between rounded-(--g-radius) px-2.5 py-1.5 text-xs transition-colors',
                      player.isUser
                        ? won
                          ? 'bg-[color-mix(in_oklab,var(--g-success)_15%,transparent)] border border-(--g-success)/60 shadow-[0_0_10px_color-mix(in_oklab,var(--g-success)_25%,transparent)]'
                          : lost
                          ? 'bg-[#ef4444]/15 border border-[#ef4444]/40 shadow-[0_0_8px_rgba(239,68,68,0.2)]'
                          : 'bg-[#fbbf24]/10 border border-[#fbbf24]/40 shadow-[0_0_8px_rgba(251,191,36,0.15)]'
                        : won
                        ? 'hover:bg-(--g-surface-2)/40'
                        : lost
                        ? 'opacity-40 hover:bg-(--g-surface-2)/20'
                        : 'hover:bg-(--g-surface-2)/40',
                    )}
                  >
                    {/* User / Avatar Column */}
                    <div className="flex items-center gap-1.5 min-w-0 flex-1">
                      {player.isUser ? (
                        <span
                          className={cn(
                            'rounded px-1.5 py-0.2 text-[10px] font-black uppercase transition-colors',
                            won
                              ? 'bg-(--g-success) text-(--g-success-fg) shadow-[0_0_6px_color-mix(in_oklab,var(--g-success)_50%,transparent)]'
                              : lost
                              ? 'bg-[#ef4444] text-white shadow-[0_0_6px_rgba(239,68,68,0.4)]'
                              : 'bg-[#fbbf24] text-[#071824] shadow-[0_0_6px_rgba(251,191,36,0.5)]',
                          )}
                        >
                          You
                        </span>
                      ) : player.isHidden ? (
                        <span className="flex items-center gap-1 text-[11px] font-semibold text-(--g-muted)">
                          {/* Spy / Sunglasses icon */}
                          <svg
                            className="w-3.5 h-3.5 shrink-0 text-(--g-muted)"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                          >
                            <path d="M12 2C8 2 4 4 2 8l2 2 3-1 2 2 3-3 3 3 2-2 3 1 2-2c-2-4-6-6-10-6zM5 14a3 3 0 1 0 6 0 3 3 0 0 0-6 0zm8 0a3 3 0 1 0 6 0 3 3 0 0 0-6 0z" />
                          </svg>
                          Hidden
                        </span>
                      ) : (
                        <span className="truncate text-[11px] font-semibold text-(--g-fg)/90">
                          {player.name}
                        </span>
                      )}
                    </div>

                    {/* Target Multiplier Column (TURNS GREEN WHEN WON, RED WHEN LOST FOR USER) */}
                    <div className="flex items-center justify-center px-2">
                      <span
                        className={cn(
                          'text-xs font-bold tabular-nums transition-colors',
                          won
                            ? 'text-(--g-success) font-black drop-shadow-[0_0_8px_color-mix(in_oklab,var(--g-success)_70%,transparent)]'
                            : lost
                            ? player.isUser
                              ? 'text-[#ef4444] font-bold line-through'
                              : 'text-(--g-muted) line-through'
                            : player.isUser
                            ? 'text-[#fbbf24] font-bold'
                            : 'text-(--g-fg)',
                        )}
                      >
                        {formatMult(player.target)}
                      </span>
                    </div>

                    {/* Bet Amount / Payout Column */}
                    <div className="flex items-center justify-end min-w-[75px] text-right">
                      {won ? (
                        <span className="text-[11px] font-bold tabular-nums text-(--g-success)">
                          +{player.currencySymbol}
                          {formatMoney(player.bet * player.target)}
                        </span>
                      ) : lost && player.isUser ? (
                        <span className="text-[11px] font-bold tabular-nums text-[#ef4444]">
                          −{player.currencySymbol}
                          {formatMoney(player.bet)}
                        </span>
                      ) : (
                        <span
                          className={cn(
                            'text-[11px] font-medium tabular-nums',
                            lost ? 'text-(--g-muted)' : player.isUser ? 'text-[#fbbf24]' : 'text-(--g-muted)',
                          )}
                        >
                          {player.currencySymbol}
                          {formatMoney(player.bet)}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
