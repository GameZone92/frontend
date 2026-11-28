import { useId, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AuthPromptHost,
  FlipCard3D,
  GameAsset,
  GameParagraph,
  PlayingCardBack,
  StageResultToast,
  StageStatus,
  Tile3D,
  cn,
  formatMoney,
  useGameAsset,
  useGameAuthed,
  useGameBalance,
  type DepthTone,
} from '../../core';
import { useBlackjackStore } from '../store/blackjackStore';
import type { BlackjackCard } from '../types';
import { handValue, outcomeLabel, rankLabel } from '../utils/blackjack';
import { StakeChips } from './StakeChips';

/** READY / YOUR TURN / DEALER / WIN … pill for the stage header. */
export function BlackjackStatus() {
  const status = useBlackjackStore((s) => s.status);
  const lastResult = useBlackjackStore((s) => s.lastResult);
  if (status === 'player-turn') {
    return (
      <StageStatus tone="info" live>
        Your turn
      </StageStatus>
    );
  }
  if (status === 'dealer-turn') {
    return (
      <StageStatus tone="info" live>
        Dealer
      </StageStatus>
    );
  }
  if (!lastResult) return <StageStatus>Ready</StageStatus>;
  if (lastResult.outcome === 'player-blackjack') {
    return <StageStatus tone="gold">Blackjack</StageStatus>;
  }
  if (lastResult.kind === 'win') return <StageStatus tone="win">Win</StageStatus>;
  if (lastResult.kind === 'push') return <StageStatus tone="info">Push</StageStatus>;
  return <StageStatus tone="loss">Loss</StageStatus>;
}

const cardProps = (c: BlackjackCard) => ({ rank: rankLabel(c.rank), suit: c.suit });

/** Faint embossed table inscription on a curved baseline (token-tinted). */
function TableInscription() {
  const id = useId();
  const arc = `bj-arc-${id}`;
  const fill = 'color-mix(in oklab, var(--g-fg) 16%, transparent)';
  const shade = 'oklch(0 0 0 / calc(0.45 * var(--g-shadow, 1)))';
  const text = (color: string, ink?: boolean) => (
    <text
      x="0"
      y="0"
      textAnchor="middle"
      style={{
        fill: color,
        font: '800 var(--text-2xl) var(--g-font-heading)',
        letterSpacing: '0.2em',
        ...(ink
          ? {
              stroke: 'var(--g-text-stroke-c, transparent)',
              strokeWidth: 'var(--g-text-stroke-w, 0px)',
              paintOrder: 'stroke fill',
            }
          : null),
      }}
    >
      <textPath href={`#${arc}`} startOffset="50%">
        BLACKJACK PAYS 3:2
      </textPath>
    </text>
  );
  return (
    <svg
      aria-hidden
      viewBox="0 0 600 78"
      className="pointer-events-none h-[60px] w-full max-w-[520px] select-none frame-sm:h-[72px]"
    >
      <defs>
        <path id={arc} d="M 40 14 Q 300 70 560 14" fill="none" />
      </defs>
      {/* embossed shade: follows the edge / shadow dials, hidden by flat skins */}
      <g
        className="g-deco"
        style={{ transform: 'translate(calc(1px * var(--g-edge-scale, 1)), calc(2px * var(--g-edge-scale, 1)))' }}
      >
        {text(shade)}
      </g>
      {text(fill, true)}
      <text
        x="300"
        y="70"
        textAnchor="middle"
        style={{ fill, font: '600 var(--text-2xs) var(--g-font-body)', letterSpacing: '0.32em' }}
      >
        DEALER STANDS ON 17
      </text>
    </svg>
  );
}

type PillTone = 'empty' | 'normal' | 'bust' | 'best' | 'win';
const PILL: Record<PillTone, { tone: DepthTone; text: string }> = {
  empty: { tone: 'neutral', text: 'text-(--g-muted)' },
  normal: { tone: 'neutral', text: 'text-(--g-fg)' },
  bust: { tone: 'danger', text: 'text-(--g-primary-fg)' },
  best: { tone: 'gold', text: 'text-(--g-gold-fg)' },
  win: { tone: 'success', text: 'text-(--g-success-fg)' },
};

/** Extruded hand-total pill with its caption. */
function TotalPill({
  label,
  total,
  tone,
  soft,
}: {
  label: string;
  total: string;
  tone: PillTone;
  soft?: boolean;
}) {
  const p = PILL[tone];
  return (
    <div className="flex flex-col items-center gap-1.5">
      <span className="text-(length:--g-text-2xs) font-bold uppercase tracking-[0.06em] text-(--g-fg)/55 frame-sm:text-(length:--g-text-2xs)">
        {label}
      </span>
      <Tile3D
        as="div"
        tone={p.tone}
        lift={4}
        radius={999}
        state={tone === 'empty' ? 'dim' : 'idle'}
        className={cn('grid h-9 min-w-11 place-items-center px-3 frame-sm:h-10 frame-sm:min-w-14', p.text)}
      >
        <motion.span
          key={total}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 520, damping: 22 }}
          className="relative font-(family-name:--g-font-heading) text-(length:--g-text-xl) font-bold leading-none tabular-nums frame-sm:text-(length:--g-text-2xl)"
        >
          {total}
        </motion.span>
      </Tile3D>
      <span
        className={cn(
          'h-3 text-(length:--g-text-2xs) font-semibold uppercase tracking-[0.06em] text-(--g-fg)/45',
          !soft && 'invisible',
        )}
      >
        soft
      </span>
    </div>
  );
}

/** Two dashed ghost slots where cards will land. */
function GhostSlots() {
  return (
    <div className="absolute flex">
      {[0, 1].map((i) => (
        <div
          key={i}
          className={cn(
            'h-24 w-[68px] rounded-[calc(var(--radius-lg,0.5rem)*var(--g-radius-scale,1))] border-2 border-dashed border-(--g-fg)/12 bg-[color-mix(in_oklab,var(--g-bg)_10%,transparent)] shadow-[inset_0_2px_6px_oklch(0_0_0/calc(0.35*var(--g-shadow,1)))] frame-sm:h-36 frame-sm:w-[103px]',
            i > 0 && 'ml-2',
          )}
          style={{ transform: `rotate(calc(${i === 0 ? -2 : 2}deg * var(--g-tilt, 1)))` }}
        />
      ))}
    </div>
  );
}

function HandRow({
  cards,
  hiddenIdx,
  dealer,
  dim,
}: {
  cards: BlackjackCard[];
  hiddenIdx?: number;
  dealer?: boolean;
  dim?: boolean;
}) {
  const mid = (cards.length - 1) / 2;
  return (
    <div className="relative flex h-[124px] min-w-[104px] items-center justify-center frame-sm:h-[160px] frame-sm:min-w-[140px]">
      {cards.length === 0 ? <GhostSlots /> : null}
      <div className="flex items-center">
        <AnimatePresence mode="popLayout">
          {cards.map((c, i) => {
            const off = i - mid;
            // the first four cards are dealt in turn: player, dealer, player, dealer
            const order = i < 2 ? i * 2 + (dealer ? 1 : 0) : 0;
            return (
              <motion.div
                key={c.id}
                layout="position"
                exit={{ opacity: 0, y: 18, transition: { duration: 0.18 } }}
                className={i === 0 ? '' : '-ml-7 frame-sm:-ml-11'}
                style={{ zIndex: i }}
              >
                <div
                  style={{
                    transform: `translateY(calc(${Math.abs(off) * 2}px * var(--g-tilt, 1))) rotate(calc(${off * 2.5}deg * var(--g-tilt, 1)))`,
                    transition: 'transform 0.3s ease',
                  }}
                >
                  <FlipCard3D
                    size="lg"
                    enter="deal"
                    delay={order * 0.16}
                    faceUp={i !== hiddenIdx}
                    state={dim ? 'dim' : 'none'}
                    {...cardProps(c)}
                  />
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}

/** [side slot] [hand] [total pill] row, with the hand on the stage's vertical axis. */
function HandZone({ side, hand, pill }: { side?: ReactNode; hand: ReactNode; pill: ReactNode }) {
  return (
    <div className="grid w-full grid-cols-[1fr_auto_1fr] items-center gap-2 frame-sm:gap-6">
      <div className="flex min-w-0 justify-end">{side}</div>
      <div className="min-w-0">{hand}</div>
      <div className="flex min-w-0 justify-start">{pill}</div>
    </div>
  );
}

/** Shoe on the dealer's side: three face-down cards, slightly rotated. */
function Shoe() {
  return (
    <div className="relative hidden h-24 w-20 frame-sm:block" aria-hidden>
      {/* slot art: 5:6 (e.g. 400x480), fills the shoe box */}
      <GameAsset
        slot="blackjack-shoe"
        className="absolute inset-0 size-full"
        fallback={[0, 1, 2].map((i) => (
          <div
            key={i}
            className="absolute"
            style={{
              left: i * 3,
              top: 8 - i * 3,
              transform: `rotate(calc(${-8 + i * 2}deg * var(--g-tilt, 1)))`,
            }}
          >
            <PlayingCardBack size="sm" />
          </div>
        ))}
      />
    </div>
  );
}

/** Betting circle in front of the player, with the stake stacked inside. */
function BetCircle({ amount, doubled }: { amount: number; doubled: boolean }) {
  // with `blackjack-bet-circle` art (square, e.g. 144x144) the art replaces the dashed ring
  const hasArt = useGameAsset('blackjack-bet-circle') != null;
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div
        className={cn(
          'relative grid size-[60px] place-items-center rounded-full frame-sm:size-[72px]',
          !hasArt &&
            'border-2 border-dashed shadow-[inset_0_3px_8px_oklch(0_0_0/calc(0.4*var(--g-shadow,1))),0_1px_0_oklch(1_1_1/calc(0.08*var(--g-light,1)))]',
          !hasArt && (amount > 0 ? 'border-(--g-gold)/55' : 'border-(--g-fg)/18'),
        )}
      >
        <GameAsset slot="blackjack-bet-circle" className="absolute inset-0 size-full" fallback={null} />
        {amount <= 0 ? (
          <span className="text-(length:--g-text-2xs) font-bold uppercase tracking-[0.06em] text-(--g-fg)/35">Bet</span>
        ) : (
          <StakeChips amount={amount} size={36} gap={4} className="-mt-3" />
        )}
      </div>
      <span className="flex h-4 items-center gap-1 text-(length:--g-text-2xs) font-bold tabular-nums text-(--g-fg)/70">
        {amount > 0 ? `$${formatMoney(amount)}` : ''}
        {doubled ? <span className="text-(--g-gold)">2×</span> : null}
      </span>
    </div>
  );
}

interface ActionProps {
  label: string;
  hint: string;
  tone: DepthTone;
  textClass: string;
  disabled: boolean;
  onClick: () => void;
}

/** Extruded action tile along the bottom of the stage. */
function ActionTile({ label, hint, tone, textClass, disabled, onClick }: ActionProps) {
  return (
    <Tile3D
      tone={tone}
      lift={6}
      radius={12}
      state={disabled ? 'dim' : 'idle'}
      onClick={onClick}
      disabled={disabled}
      aria-label={`${label}: ${hint}`}
      className={cn(
        'flex h-12 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-2 frame-sm:h-16',
        textClass,
      )}
    >
      <span className="relative text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))] font-bold uppercase tracking-[0.06em] frame-sm:text-(length:--g-text-base) frame-sm:[line-height:var(--tw-leading,var(--g-lh-base))]">
        {label}
      </span>
      <span className="relative text-(length:--g-text-2xs) font-semibold opacity-75 frame-max-sm:hidden">{hint}</span>
    </Tile3D>
  );
}

export function BlackjackStage() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();
  const status = useBlackjackStore((s) => s.status);
  const bet = useBlackjackStore((s) => s.bet);
  const doubled = useBlackjackStore((s) => s.doubled);
  const playerHand = useBlackjackStore((s) => s.playerHand);
  const dealerHand = useBlackjackStore((s) => s.dealerHand);
  const dealerHoleHidden = useBlackjackStore((s) => s.dealerHoleHidden);
  const lastResult = useBlackjackStore((s) => s.lastResult);
  const hit = useBlackjackStore((s) => s.hit);
  const stand = useBlackjackStore((s) => s.stand);
  const double = useBlackjackStore((s) => s.double);

  const [authOpen, setAuthOpen] = useState(false);

  const isPlayerTurn = status === 'player-turn';
  const showResult = status === 'idle' && lastResult != null;

  const playerVal = handValue(playerHand);
  const visibleDealerCards = dealerHoleHidden ? dealerHand.slice(0, 1) : dealerHand;
  const dealerVal = handValue(visibleDealerCards);

  const canDouble =
    isPlayerTurn &&
    !doubled &&
    playerHand.length === 2 &&
    isAuthed &&
    bet > 0 &&
    bet <= balance;

  const guard = (fn: () => void) => () => {
    if (!isAuthed) {
      setAuthOpen(true);
      return;
    }
    fn();
  };

  const subtitle = isPlayerTurn
    ? doubled
      ? 'Doubled — waiting for the dealer'
      : 'Hit to draw · Stand to settle · Double to add a single card at 2× stake'
    : status === 'dealer-turn'
      ? 'Dealer playing…'
      : showResult && lastResult
        ? outcomeLabel(lastResult.outcome)
        : 'Place a bet and Deal to begin';

  const kind = lastResult?.kind ?? 'loss';
  const net =
    kind === 'win'
      ? (lastResult?.amount ?? 0)
      : (lastResult?.stake ?? 0);

  const playerTone: PillTone =
    playerHand.length === 0
      ? 'empty'
      : playerVal.total > 21
        ? 'bust'
        : playerVal.total === 21
          ? 'best'
          : showResult && kind === 'win'
            ? 'win'
            : 'normal';
  const dealerTone: PillTone =
    dealerHand.length === 0
      ? 'empty'
      : dealerVal.total > 21
        ? 'bust'
        : showResult && kind === 'loss'
          ? 'win'
          : 'normal';

  // the losing hand dims once the round is settled
  const dimDealer = showResult && kind === 'win';
  const dimPlayer = showResult && kind === 'loss';

  return (
    <>
      {/* result light on the felt: success on a win, danger on a loss */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-6 transition-opacity duration-500"
        style={{
          opacity: showResult && kind !== 'push' ? 1 : 0,
          background: `radial-gradient(ellipse 60% 55% at 50% 55%, color-mix(in oklab, var(${kind === 'win' ? '--g-success' : '--g-danger'}) calc(22% * var(--g-glow, 1)), transparent), transparent 75%)`,
        }}
      />

      <div className="relative flex w-full max-w-[720px] flex-col items-center gap-1 frame-sm:gap-2">
        <HandZone
          side={<Shoe />}
          hand={
            <HandRow
              dealer
              cards={dealerHand}
              hiddenIdx={dealerHoleHidden ? 1 : undefined}
              dim={dimDealer}
            />
          }
          pill={
            <TotalPill
              label="Dealer"
              tone={dealerTone}
              total={
                dealerHand.length === 0
                  ? '—'
                  : dealerHoleHidden
                    ? `${dealerVal.total}+?`
                    : String(dealerVal.total)
              }
            />
          }
        />

        <TableInscription />

        <HandZone
          side={<BetCircle amount={doubled ? bet * 2 : bet} doubled={doubled} />}
          hand={<HandRow cards={playerHand} dim={dimPlayer} />}
          pill={
            <TotalPill
              label="Player"
              tone={playerTone}
              soft={playerHand.length > 0 && playerVal.soft && playerVal.total < 21}
              total={playerHand.length === 0 ? '—' : String(playerVal.total)}
            />
          }
        />

        <div
          className={cn(
            'mt-3 w-full max-w-[420px] transition-opacity duration-200',
            isPlayerTurn ? 'opacity-100' : 'pointer-events-none opacity-0',
          )}
        >
          <div className="flex gap-2 pb-1.5 frame-sm:gap-3">
            <ActionTile
              label="Hit"
              hint="Draw card"
              tone="info"
              textClass="text-(--g-success-fg)"
              disabled={!isPlayerTurn || !isAuthed}
              onClick={guard(hit)}
            />
            <ActionTile
              label="Stand"
              hint="Settle hand"
              tone="danger"
              textClass="text-(--g-primary-fg)"
              disabled={!isPlayerTurn || !isAuthed}
              onClick={guard(stand)}
            />
            <ActionTile
              label="Double"
              hint={canDouble ? '2× · 1 card' : 'Unavailable'}
              tone="gold"
              textClass="text-(--g-gold-fg)"
              disabled={!isPlayerTurn || !canDouble}
              onClick={guard(double)}
            />
          </div>
        </div>

        <GameParagraph variant="hint" className="flex min-h-8 max-w-[460px] items-center text-center">
          {subtitle}
        </GameParagraph>
      </div>

      <StageResultToast
        show={showResult}
        resultKey={`${lastResult?.kind}-${lastResult?.outcome}-${lastResult?.playerTotal}-${lastResult?.dealerTotal}`}
        tone={kind}
        label={lastResult ? outcomeLabel(lastResult.outcome) : ''}
        value={`${kind === 'win' ? '+' : kind === 'push' ? '±' : '−'}$${formatMoney(net)}`}
      />

      <AuthPromptHost open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
