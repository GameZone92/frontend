import { useEffect, useRef } from 'react';
import {
  InfoIcon,
  StatTile,
  formatMoney,
  formatMultiplier,
  useHasUser,
  useIsDemoSession,
} from '../../core';
import { useTwistStore } from '../store/twistStore';

export function TwistStats() {
  const hasUser = useHasUser();
  const isDemo = useIsDemoSession();

  const demoHistory = useTwistStore((s) => s.demoHistory);
  const userStats = useTwistStore((s) => s.userStats);
  const fetchUserStats = useTwistStore((s) => s.fetchUserStats);
  const latestRoundId = useTwistStore((s) => s.lastResult?.id ?? s.history[0]?.id);

  const lastFetchedRoundRef = useRef<string | undefined>(latestRoundId);
  const mountedRef = useRef(false);

  useEffect(() => {
    if (isDemo || !hasUser) return;

    // 1. Initial mount of Stats tab: fetch stats once
    if (!mountedRef.current) {
      mountedRef.current = true;
      lastFetchedRoundRef.current = latestRoundId;
      fetchUserStats();
      return;
    }

    // 2. After mount: ONLY fetch when a round has genuinely settled with a new ID
    if (latestRoundId && latestRoundId !== lastFetchedRoundRef.current) {
      lastFetchedRoundRef.current = latestRoundId;
      fetchUserStats();
    }
  }, [isDemo, hasUser, fetchUserStats, latestRoundId]);

  // Demo session calculations
  const demoTotalBets = demoHistory.length;
  const demoTotalWagered = demoHistory.reduce((s, r) => s + (r.bet || 0), 0);
  const demoTotalWon = demoHistory.reduce((s, r) => s + (r.payout || 0), 0);
  const demoCashedOutBets = demoHistory.filter((r) => r.status === 'settled' && r.outcome === 'win' && r.payout > 0);
  const demoTotalCashedOut = demoCashedOutBets.reduce((s, r) => s + (r.payout || 0), 0);
  const demoCashoutsCount = demoCashedOutBets.length;
  const demoNetProfit = Number((demoTotalWon - demoTotalWagered).toFixed(2));
  const demoWinsCount = demoHistory.filter((r) => r.outcome === 'win' || r.payout > 0).length;
  const demoWinPercentage =
    demoTotalBets > 0 ? Number(((demoWinsCount / demoTotalBets) * 100).toFixed(1)) : 0;
  const demoHighestMultiplier = demoHistory.reduce(
    (m, r) => Math.max(m, r.cashoutMultiplier || 0),
    0
  );
  const demoHighestWinPayout = demoHistory.reduce((m, r) => Math.max(m, r.payout || 0), 0);

  // Active metrics based on real / demo mode
  const totalBets = isDemo ? demoTotalBets : (userStats?.totalBets ?? 0);
  const totalWagered = isDemo ? demoTotalWagered : (userStats?.totalWagered ?? 0);
  const totalWon = isDemo ? demoTotalWon : (userStats?.totalWon ?? 0);
  const totalCashedOut = isDemo ? demoTotalCashedOut : (userStats?.totalCashedOut ?? demoTotalCashedOut);
  const cashoutsCount = isDemo ? demoCashoutsCount : (userStats?.cashoutsCount ?? demoCashoutsCount);
  const netProfit = isDemo ? demoNetProfit : (userStats?.netProfit ?? 0);
  const winsCount = isDemo ? demoWinsCount : (userStats?.winsCount ?? 0);
  const winPercentage = isDemo ? demoWinPercentage : (userStats?.winPercentage ?? 0);
  const highestMultiplier = isDemo ? demoHighestMultiplier : (userStats?.highestMultiplier ?? 0);
  const highestWinPayout = isDemo ? demoHighestWinPayout : (userStats?.highestWinPayout ?? 0);

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 frame-sm:grid-cols-3 frame-md:grid-cols-5 gap-2 frame-sm:gap-3">
        {/* 1. Total Bet */}
        <StatTile
          label="Total Bet"
          value={`$${formatMoney(totalWagered)}`}
          tone={totalWagered > 0 ? 'default' : 'muted'}
          hint={`${totalBets} bet${totalBets === 1 ? '' : 's'} placed`}
        />

        {/* 2. Total Win */}
        <StatTile
          label="Total Win"
          value={`$${formatMoney(totalWon)}`}
          tone={totalWon > 0 ? 'success' : 'muted'}
          hint={`${winPercentage.toFixed(1)}% Win Rate (${winsCount} won)`}
        />

        {/* 3. Total Cashed Out */}
        <StatTile
          label="Total Cashed Out"
          value={`$${formatMoney(totalCashedOut)}`}
          tone={totalCashedOut > 0 ? 'success' : 'muted'}
          hint={`${cashoutsCount} cashout${cashoutsCount === 1 ? '' : 's'} claimed`}
        />

        {/* 4. Profit / Loss */}
        <StatTile
          label="Profit / Loss"
          value={`${netProfit > 0 ? '+' : netProfit < 0 ? '-' : ''}$${formatMoney(Math.abs(netProfit))}`}
          tone={netProfit > 0 ? 'success' : netProfit < 0 ? 'danger' : 'muted'}
          hint={
            netProfit > 0
              ? 'Overall Profit'
              : netProfit < 0
                ? 'Overall Loss'
                : 'Break-even'
          }
        />

        {/* 5. Highest Multiplier */}
        <StatTile
          label="Highest Multiplier"
          value={highestMultiplier > 0 ? formatMultiplier(highestMultiplier) : '—'}
          tone={highestMultiplier >= 10 ? 'gold' : highestMultiplier > 0 ? 'accent' : 'muted'}
          hint={
            highestWinPayout > 0
              ? `Top Win: +$${formatMoney(highestWinPayout)}`
              : 'Top winning multiplier'
          }
        />
      </div>

      {/* Note about 3 months data */}
      <div className="flex items-center gap-1.5 text-xs text-white/45 px-1">
        <InfoIcon className="w-3.5 h-3.5 text-white/40 shrink-0" />
        <span>
          {isDemo
            ? 'Note: Demo statistics are based on current session rounds.'
            : 'Note: Showing profit & loss statistics for the last 3 months.'}
        </span>
      </div>
    </div>
  );
}
