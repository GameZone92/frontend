import { GameParagraph, PlayingCardFace, Tile3D, cn, type DepthTone, type FairFrameProps } from '../../core';
import { handValue, outcomeLabel, outcomeTone, rankLabel } from '../utils/blackjack';
import { toBlackjackCards, type BlackjackFairResult, type FairCard } from './index';

type PillTone = 'normal' | 'bust' | 'best' | 'win';
const PILL: Record<PillTone, { tone: DepthTone; text: string }> = {
  normal: { tone: 'neutral', text: 'text-(--g-fg)' },
  bust: { tone: 'danger', text: 'text-(--g-primary-fg)' },
  best: { tone: 'gold', text: 'text-(--g-gold-fg)' },
  win: { tone: 'success', text: 'text-(--g-success-fg)' },
};

function TotalPill({ total, tone, soft }: { total: number; tone: PillTone; soft: boolean }) {
  const p = PILL[tone];
  return (
    <Tile3D
      as="div"
      tone={p.tone}
      lift={4}
      radius={999}
      className={cn('grid h-8 min-w-11 place-items-center px-3', p.text)}
      title={soft ? 'soft total' : undefined}
    >
      <span className="relative font-(family-name:--g-font-heading) text-(length:--g-text-lg) font-bold leading-none tabular-nums">
        {total}
      </span>
    </Tile3D>
  );
}

function Hand({ cards, outlined, dim }: { cards: FairCard[]; outlined: 'win' | 'loss' | null; dim: boolean }) {
  return (
    <div className="flex items-center justify-center gap-1.5">
      {toBlackjackCards(cards).map((c) => (
        <PlayingCardFace
          key={c.id}
          size="md"
          rank={rankLabel(c.rank)}
          suit={c.suit}
          state={outlined ?? (dim ? 'dim' : 'none')}
        />
      ))}
    </div>
  );
}

/** Static picture of a blackjack hand: the dealer's cards over the player's, with both totals. */
export function BlackjackFairFrame({ snapshot }: FairFrameProps<BlackjackFairResult>) {
  const { playerHand, dealerHand, outcome, doubled } = snapshot.result;
  const player = handValue(toBlackjackCards(playerHand));
  const dealer = handValue(toBlackjackCards(dealerHand));
  const tone = outcomeTone(outcome);
  const playerWon = tone === 'win' || tone === 'mega';
  const playerLost = tone === 'loss';

  const playerPill: PillTone = player.total > 21 ? 'bust' : player.total === 21 ? 'best' : playerWon ? 'win' : 'normal';
  const dealerPill: PillTone = dealer.total > 21 ? 'bust' : playerLost ? 'win' : 'normal';

  return (
    <div className="flex w-full max-w-[420px] flex-col items-center gap-4">
      <div className="flex flex-col items-center gap-2">
        <TotalPill total={dealer.total} tone={dealerPill} soft={dealer.soft} />
        <Hand cards={dealerHand} outlined={null} dim={playerWon} />
      </div>
      <div className="flex flex-col items-center gap-2">
        <Hand cards={playerHand} outlined={playerLost ? 'loss' : playerWon ? 'win' : null} dim={false} />
        <TotalPill total={player.total} tone={playerPill} soft={player.soft} />
      </div>
      <GameParagraph variant="hint" className="text-center">
        {outcomeLabel(outcome)}
        {doubled ? ' · doubled' : ''}
      </GameParagraph>
    </div>
  );
}
