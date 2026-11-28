import { useMemo } from 'react';
import {
  GameTag,
  RoundHistoryPanel,
  formatMoney,
  formatMultiplier,
  formatTime,
  useIsDemoSession,
  type GameTagTone,
  type HistoryColumn,
} from '@games/core';
import { usePendingRoundIds } from '@games/core/fair';
import { getCurrentGameId } from '@games/core/platform';
import { useUnifiedHistory, type UnifiedRound } from '@shared/utils/unifiedHistory';

const toneOf = (r: UnifiedRound): GameTagTone =>
  r.outcome === 'push'
    ? 'neutral'
    : r.outcome === 'loss' || r.multiplier === 0
      ? 'loss'
      : r.multiplier >= 5
        ? 'gold'
        : 'win';

function columns(currentGameId: string | null): HistoryColumn<UnifiedRound>[] {
  return [
    {
      key: 'game',
      header: 'Game',
      render: (r) => (
        // The game you're on stays bright so its rounds stand out among the rest.
        <span className={r.gameId === currentGameId ? 'font-bold' : 'text-(--g-muted)'}>
          {r.gameName}
        </span>
      ),
    },
    {
      key: 'time',
      header: 'Time',
      hideOnMobile: true,
      render: (r) => <span className="text-(--g-muted)">{formatTime(r.timestamp)}</span>,
    },
    { key: 'bet', header: 'Bet', render: (r) => `$${formatMoney(r.bet)}` },
    {
      key: 'multiplier',
      header: 'Multiplier',
      render: (r) => (
        <GameTag variant="result-text" tone={toneOf(r)}>
          {formatMultiplier(r.multiplier)}
        </GameTag>
      ),
    },
    {
      key: 'payout',
      header: 'Payout',
      render: (r) => {
        const net = r.payout - r.bet;
        if (net > 0) {
          return <span className="font-bold text-(--g-success)">+${formatMoney(net)}</span>;
        }
        if (net < 0) {
          return <span className="font-bold text-(--g-danger)">−${formatMoney(-net)}</span>;
        }
        return <span className="font-bold text-(--g-muted)">$0.00</span>;
      },
    },
  ];
}

/**
 * The "All Bets" tab under every game (registered as `ui.AllBets` in `app/gamesPlatform.ts`):
 * the player's rounds from every game, newest first. Follows demo mode like My Bets does.
 */
export function AllBetsPanel() {
  const isDemo = useIsDemoSession();
  const history = useUnifiedHistory({ includeDemo: true });
  const pending = usePendingRoundIds();
  const currentGameId = getCurrentGameId();

  // Rows are keyed by game + id (ids are only unique per game), so the panel's own
  // pending-round filter can't match them: drop rounds still in progress here instead.
  const rows = useMemo(
    () => (pending.size === 0 ? history : history.filter((r) => !pending.has(r.id))),
    [history, pending],
  );
  const cols = useMemo(() => columns(currentGameId), [currentGameId]);

  return (
    <RoundHistoryPanel
      rows={rows}
      columns={cols}
      getKey={(r) => `${r.gameId}:${r.id}`}
      emptyText={
        isDemo
          ? 'No demo bets yet. Your demo rounds from every game show up here.'
          : 'No bets yet. Your rounds from every game show up here.'
      }
    />
  );
}
