import { GameParagraph, cn, formatMoney, type FairFrameProps } from '../../core';
import { TeenPattiCardFace } from '../components/TeenPattiCard';
import type { TeenPattiHandRank, TeenPattiSide } from '../types';
import { BET_KEYS, BET_LABEL, BONUS_LABEL, HAND_LABEL, rankLabel, winnerLabel, zoneMultiplier } from '../utils/teenPatti';
import { toTeenPattiCards, type FairCard, type TeenPattiFairResult } from './index';

function HandColumn({
  side,
  cards,
  rank,
  state,
}: {
  side: TeenPattiSide;
  cards: FairCard[];
  rank: TeenPattiHandRank;
  state: 'none' | 'win' | 'dim';
}) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-2">
      <span className="text-center text-(length:--g-text-xs) font-bold tracking-[0.06em] text-(--g-fg) uppercase">
        <span className="whitespace-nowrap">Player {side === 'a' ? 'A' : 'B'} ·</span>{' '}
        <span className="whitespace-nowrap text-(--g-muted)">{HAND_LABEL[rank]}</span>
      </span>
      <div className="flex items-center justify-center gap-1.5">
        {toTeenPattiCards(cards).map((c) => (
          <TeenPattiCardFace key={c.id} size="sm" rank={rankLabel(c.rank)} suit={c.suit} state={state} />
        ))}
      </div>
    </div>
  );
}

/** Static picture of a teen patti round: both hands, the 6-card hand and the stakes placed. */
export function TeenPattiFairFrame({ snapshot }: FairFrameProps<TeenPattiFairResult>) {
  const result = snapshot.result;
  const state = (side: TeenPattiSide) =>
    result.winner === 'tie' ? 'none' : result.winner === side ? 'win' : 'dim';
  const staked = BET_KEYS.filter((k) => (result.bets[k] ?? 0) > 0);

  return (
    <div className="flex w-full max-w-[520px] flex-col items-center gap-4">
      {/* side by side when the frame fits both hands at full size (24rem),
          otherwise Player A above Player B; bottoms aligned so the cards line up */}
      <div className="@container w-full">
        <div className="grid grid-cols-2 items-end gap-6 @max-sm:grid-cols-1 @max-sm:gap-5">
          <HandColumn side="a" cards={result.handA} rank={result.rankA} state={state('a')} />
          <HandColumn side="b" cards={result.handB} rank={result.rankB} state={state('b')} />
        </div>
      </div>
      <GameParagraph variant="hint">
        {winnerLabel(result.winner)}
        {result.winner === 'tie' ? '' : ' wins'} · 6 cards: {BONUS_LABEL[result.bonus]}
      </GameParagraph>
      {staked.length > 0 ? (
        <ul className="grid w-full gap-1.5">
          {staked.map((k) => {
            const stake = result.bets[k];
            const mult = zoneMultiplier(k, result);
            return (
              <li
                key={k}
                className="flex items-center justify-between rounded-(--g-radius) bg-(--g-surface-2) px-3 py-2 text-(length:--g-text-xs) font-semibold"
              >
                <span className="text-(--g-fg)">{BET_LABEL[k]}</span>
                <span className={cn('tabular-nums', mult > 1 ? 'text-(--g-success)' : 'text-(--g-muted)')}>
                  ${formatMoney(stake)} → ${formatMoney(stake * mult)}
                </span>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
