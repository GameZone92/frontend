import { GameParagraph, PlayingCardFace, Tile3D, cn, formatMoney, type DepthTone, type FairFrameProps } from '../../core';
import type { BaccaratBetKey } from '../types';
import { MULTIPLIER, handValue, outcomeLabel, rankLabel } from '../utils/baccarat';
import { toBaccaratCards, type BaccaratFairResult, type FairCard } from './index';

const PAD_TONE: Record<BaccaratBetKey, DepthTone> = { player: 'info', tie: 'success', banker: 'danger' };
const PAD_LABEL: Record<BaccaratBetKey, string> = { player: 'Player', tie: 'Tie', banker: 'Banker' };

function HandColumn({
  label,
  tone,
  cards,
  winner,
  loser,
}: {
  label: string;
  tone: DepthTone;
  cards: FairCard[];
  winner: boolean;
  loser: boolean;
}) {
  const total = handValue(toBaccaratCards(cards));
  const natural = total >= 8 && cards.length === 2;
  return (
    <div className={cn('flex min-w-0 flex-1 flex-col items-center gap-2', winner && '-translate-y-1')}>
      <Tile3D
        as="div"
        tone={winner ? 'success' : tone}
        lift={4}
        radius={10}
        state={loser ? 'dim' : 'idle'}
        className={cn('flex h-9 items-center gap-2 pl-3 pr-1.5', winner ? 'text-(--g-success-fg)' : 'text-(--g-fg)')}
      >
        <span className="relative text-(length:--g-text-xs) font-bold uppercase tracking-[0.06em]">{label}</span>
        <span
          className={cn(
            'relative grid h-6 min-w-7 place-items-center rounded-md px-1.5 font-(family-name:--g-font-heading) text-(length:--g-text-base) font-bold tabular-nums',
            natural ? 'bg-(--g-gold) text-(--g-gold-fg)' : 'bg-(--g-bg)/40 text-(--g-fg)',
          )}
        >
          {total}
        </span>
      </Tile3D>
      <div className="flex items-center justify-center gap-1">
        {toBaccaratCards(cards).map((c) => (
          <PlayingCardFace key={c.id} size="md" rank={rankLabel(c.rank)} suit={c.suit} state={loser ? 'dim' : winner ? 'win' : 'none'} />
        ))}
      </div>
    </div>
  );
}

/** Static picture of a baccarat round: both hands with their totals, and the stakes placed. */
export function BaccaratFairFrame({ snapshot }: FairFrameProps<BaccaratFairResult>) {
  const { playerHand, bankerHand, bets, outcome } = snapshot.result;
  const isWinner = (side: 'player' | 'banker') => outcome === 'tie' || outcome === side;
  const keys: BaccaratBetKey[] = ['player', 'tie', 'banker'];

  return (
    <div className="flex w-full max-w-[460px] flex-col items-center gap-4">
      <div className="flex w-full items-start justify-center gap-3 frame-sm:gap-6">
        <HandColumn label="Player" tone="info" cards={playerHand} winner={isWinner('player')} loser={!isWinner('player')} />
        <HandColumn label="Banker" tone="danger" cards={bankerHand} winner={isWinner('banker')} loser={!isWinner('banker')} />
      </div>
      <div className="grid w-full grid-cols-3 gap-2">
        {keys.map((k) => {
          const stake = bets[k] ?? 0;
          const won = stake > 0 && (outcome === k || (outcome === 'tie' && k !== 'tie'));
          return (
            <Tile3D
              as="div"
              key={k}
              tone={PAD_TONE[k]}
              lift={4}
              radius={10}
              state={stake > 0 ? 'idle' : 'dim'}
              className={cn(
                'flex h-12 flex-col items-center justify-center gap-0.5',
                k === 'tie' ? 'text-(--g-success-fg)' : 'text-(--g-fg)',
                won && 'outline-2 outline-offset-2 outline-(--g-gold)',
              )}
            >
              <span className="relative text-(length:--g-text-xs) font-bold uppercase tracking-[0.06em]">
                {PAD_LABEL[k]} <span className="opacity-70">{MULTIPLIER[k]}x</span>
              </span>
              <span className="relative text-(length:--g-text-xs) font-bold tabular-nums opacity-85">
                {stake > 0 ? `$${formatMoney(stake)}` : '—'}
              </span>
            </Tile3D>
          );
        })}
      </div>
      <GameParagraph variant="hint">{outcomeLabel(outcome)}</GameParagraph>
    </div>
  );
}
