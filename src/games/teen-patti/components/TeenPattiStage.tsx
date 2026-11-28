import { useEffect, useId, useRef, useState, type CSSProperties, type MouseEvent, type Ref, type RefObject } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AuthPromptHost,
  FlipCard3D,
  GameButton,
  StageResultToast,
  cn,
  formatMoney,
  useGameAuthed,
} from '../../core';
import { BET_MS, useTeenPattiStore } from '../store/teenPattiStore';
import type { TeenPattiBetKey, TeenPattiCard, TeenPattiSide, TeenPattiWinner } from '../types';
import {
  HAND_LABEL,
  PAIR_PLUS,
  SIDE_MULTIPLIER,
  SIX_CARD_BONUS,
  evaluateHand,
  rankLabel,
  winnerLabel,
  zoneMultiplier,
} from '../utils/teenPatti';
import { TeenPattiCardBack, TeenPattiCardFace, TeenPattiCardSlot } from './TeenPattiCard';

/** Seconds left, to the tenth, in the betting window ending at `endsAt` (ms epoch), ticking while it runs. */
function useTimeLeft(endsAt: number | null): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (endsAt === null) return;
    const tick = () => setNow(Date.now());
    const first = window.setTimeout(tick, 0);
    const t = window.setInterval(tick, 100);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(t);
    };
  }, [endsAt]);
  if (endsAt === null) return 0;
  // `now` can be stale for a tick when a new window opens: cap at the window's length.
  return Math.min(BET_MS / 1000, Math.max(0, Math.ceil((endsAt - now) / 100) / 10));
}

/** Where a slot's card leaves from: the offset to the deck, and the deck's tilt and size there. */
type DealOrigin = { x: number; y: number; rotate: number; scale: number };

/**
 * Deal origins for each side's three slots, measured from the layout (and again
 * on resize), so a dealt card always comes off the deck.
 */
function useDealOrigins(
  stageRef: RefObject<HTMLDivElement | null>,
  deckRef: RefObject<HTMLDivElement | null>,
): Record<TeenPattiSide, DealOrigin[]> | null {
  const [origins, setOrigins] = useState<Record<TeenPattiSide, DealOrigin[]> | null>(null);
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => {
      const deck = deckRef.current?.getBoundingClientRect();
      if (!deck) return;
      const next: Record<TeenPattiSide, DealOrigin[]> = { a: [], b: [] };
      stage.querySelectorAll<HTMLElement>('[data-tp-hand]').forEach((fan) => {
        const box = fan.getBoundingClientRect();
        const css = getComputedStyle(fan);
        const dx = Number.parseFloat(css.getPropertyValue('--tp-dx')) || 0;
        const dy = Number.parseFloat(css.getPropertyValue('--tp-dy')) || 0;
        // The fan is one card plus two steps of (dx, dy).
        const w = box.width - 2 * dx;
        const h = box.height - 2 * dy;
        next[fan.dataset.tpHand as TeenPattiSide] = [0, 1, 2].map((i) => ({
          x: deck.left + deck.width / 2 - (box.left + i * dx + w / 2),
          y: deck.top + deck.height / 2 - (box.top + i * dy + h / 2),
          rotate: 90,
          // The deck lies sideways: its height is one of its cards' width.
          scale: deck.height / w,
        }));
      });
      setOrigins(next);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [stageRef, deckRef]);
  return origins;
}

/** Seconds after a dealt card sets off before it turns over: it lands face down first (0.38 s). */
const FLIP_AFTER_S = 0.5;
/** Seconds until its face fully shows (the flip runs 0.5 s); the store's deal timing matches. */
const FACE_SHOWN_S = FLIP_AFTER_S + 0.5;

/** A side's three cards, fanned down and to the right, with the PLAYER A / B tag. */
function Hand({
  side,
  cards,
  shown,
  state,
  origins,
}: {
  side: TeenPattiSide;
  cards: TeenPattiCard[];
  /** How many of the side's cards are face up. */
  shown: number;
  state: 'none' | 'win' | 'dim';
  /** Where each slot's card is dealt from (the deck); until measured, the card's default. */
  origins?: DealOrigin[];
}) {
  const rank = shown === 3 ? evaluateHand(cards).rank : null;
  return (
    <div className="flex flex-col items-center gap-2">
      <div
        data-tp-hand={side}
        className="relative h-[124px] w-[108px] [--tp-dx:20px] [--tp-dy:14px] frame-sm:h-[184px] frame-sm:w-[167px] frame-sm:[--tp-dx:32px] frame-sm:[--tp-dy:20px]"
      >
        {[0, 1, 2].map((i) => {
          const card = cards[i];
          const pos: CSSProperties = {
            left: `calc(var(--tp-dx) * ${i})`,
            top: `calc(var(--tp-dy) * ${i})`,
            zIndex: i,
          };
          // Cards sit over every empty slot, so one crossing from the deck never passes under the other hand.
          return card && i < shown ? (
            <FlipCard3D
              key={card.id}
              size="lg"
              enter="deal"
              flipMode="flip"
              flipAfter={FLIP_AFTER_S}
              from={origins?.[i]}
              rank={rankLabel(card.rank)}
              suit={card.suit}
              face={<TeenPattiCardFace rank={rankLabel(card.rank)} suit={card.suit} state={state} />}
              back={<TeenPattiCardBack />}
              className="absolute"
              style={{ ...pos, zIndex: 10 + i }}
            />
          ) : (
            <TeenPattiCardSlot key={`slot-${i}`} className="absolute" style={pos} />
          );
        })}
        <span className="absolute -top-3 right-0 z-20 flex items-center gap-1.5 rounded-full bg-(--g-bg)/85 py-0.5 pr-0.5 pl-2.5 text-(length:--g-text-2xs) font-bold tracking-wide text-(--g-fg) uppercase frame-sm:-top-4 frame-sm:text-(length:--g-text-xs) frame-sm:[line-height:var(--tw-leading,var(--g-lh-xs))]">
          Player
          <span
            className={cn(
              'grid size-5 place-items-center rounded-full text-(length:--g-text-xs) font-black text-white frame-sm:size-6 frame-sm:text-(length:--g-text-sm)',
              side === 'a' ? 'bg-(--g-info)' : 'bg-(--g-danger)',
            )}
          >
            {side === 'a' ? 'A' : 'B'}
          </span>
        </span>
      </div>
      <span
        className={cn(
          'h-6 rounded-full px-3 text-(length:--g-text-xs) leading-6 font-bold transition-opacity',
          rank ? 'opacity-100' : 'opacity-0',
          state === 'win' ? 'bg-(--g-success) text-(--g-success-fg)' : 'bg-(--g-bg)/70 text-(--g-fg)',
        )}
        style={{ transitionDelay: rank ? `${FACE_SHOWN_S}s` : '0s' }}
      >
        {rank ? HAND_LABEL[rank] : ''}
      </span>
    </div>
  );
}

/** The deck the cards are dealt from, peeking in at the top of the stage. */
function Deck({ ref }: { ref: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute top-0 right-[4%] -translate-y-[72%] rotate-90">
      {[0, 1, 2].map((i) => (
        <TeenPattiCardBack
          key={i}
          size="sm"
          className={i === 0 ? 'relative' : 'absolute top-0 left-0'}
          style={{ translate: `${i * -2}px ${i * 2}px`, zIndex: 3 - i }}
        />
      ))}
    </div>
  );
}

/** A faint rosette at the side of the table. */
function Mandala({ className }: { className?: string }) {
  const petals = Array.from({ length: 16 }, (_, i) => i * 22.5);
  return (
    <svg
      aria-hidden
      viewBox="-100 -100 200 200"
      className={cn('pointer-events-none absolute size-[300px] text-(--g-fg)/5 frame-sm:size-[380px]', className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
    >
      {[96, 80, 52, 30, 12].map((r) => (
        <circle key={r} r={r} />
      ))}
      {petals.map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <ellipse cx="0" cy="-66" rx="9" ry="16" />
          <ellipse cx="0" cy="-41" rx="5" ry="9" />
          <circle cx="0" cy="-88" r="3" />
        </g>
      ))}
    </svg>
  );
}

const PP_MAX = Math.max(...Object.values(PAIR_PLUS));
const BONUS_MAX = Math.max(...Object.values(SIX_CARD_BONUS));

const ZONES: {
  key: TeenPattiBetKey;
  label: string;
  title: string;
  sub: string;
  className: string;
}[] = [
  {
    key: 'playerA',
    label: 'Player A',
    title: 'Player A wins',
    sub: `${SIDE_MULTIPLIER}x`,
    className: 'col-start-1 row-span-2 row-start-1 pb-[14%]',
  },
  {
    key: 'sixCardBonus',
    label: '6 Cards Bonus',
    title: 'Best five-card poker hand out of all six cards',
    sub: `Max ${BONUS_MAX}x`,
    className: 'col-span-2 col-start-2 row-start-1 border-x border-b',
  },
  {
    key: 'pairPlusA',
    label: 'P+',
    title: "Pair Plus on Player A's hand",
    sub: `Max ${PP_MAX}x`,
    className: 'col-start-2 row-start-2 border-x pb-[6%]',
  },
  {
    key: 'pairPlusB',
    label: 'P+',
    title: "Pair Plus on Player B's hand",
    sub: `Max ${PP_MAX}x`,
    className: 'col-start-3 row-start-2 border-r pb-[6%]',
  },
  {
    key: 'playerB',
    label: 'Player B',
    title: 'Player B wins',
    sub: `${SIDE_MULTIPLIER}x`,
    className: 'col-start-4 row-span-2 row-start-1 pb-[14%]',
  },
];

/**
 * The betting table: Player A and Player B at the sides, the 6 Cards Bonus
 * over the two Pair Plus boxes in the middle, and a curved front edge.
 * Click a zone to stake the amount on it, right-click to take the stake back.
 */
function BetTable({ onPlace }: { onPlace: (key: TeenPattiBetKey) => void }) {
  const clipId = `tp-table-${useId().replace(/:/g, '')}`;
  const phase = useTeenPattiStore((s) => s.phase);
  const bets = useTeenPattiStore((s) => s.bets);
  const outcome = useTeenPattiStore((s) => s.outcome);
  const removeBet = useTeenPattiStore((s) => s.removeBet);
  const open = phase === 'betting';

  return (
    <div className="relative aspect-[604/170] min-h-[116px] w-full max-w-[604px]">
      <svg aria-hidden width="0" height="0" className="absolute">
        <clipPath id={clipId} clipPathUnits="objectBoundingBox">
          <path d="M0 0.06 Q0 0 0.017 0 L0.983 0 Q1 0 1 0.06 L1 0.66 Q0.5 1.34 0 0.66 Z" />
        </clipPath>
      </svg>
      <div
        className="grid size-full grid-cols-[27.8%_1fr_1fr_27.8%] grid-rows-[47%_1fr] bg-[color-mix(in_oklab,var(--g-fg)_15%,var(--g-stage))]"
        style={{ clipPath: `url(#${clipId})` }}
      >
        {ZONES.map((z) => {
          const stake = bets[z.key];
          const mult = phase === 'result' && outcome ? zoneMultiplier(z.key, outcome) : null;
          const paying = mult !== null && mult > 1;
          const push = mult === 1;
          return (
            <GameButton
              key={z.key}
              variant="plain"
              size="none"
              title={z.title}
              aria-label={`${z.title}, pays ${z.sub}${stake > 0 ? `, staked $${formatMoney(stake)}` : ''}`}
              aria-disabled={!open}
              onClick={() => open && onPlace(z.key)}
              onContextMenu={(e: MouseEvent) => {
                e.preventDefault();
                removeBet(z.key);
              }}
              className={cn(
                'relative flex-col gap-0.5 border-dashed border-(--g-fg)/35 whitespace-normal transition-colors duration-300 frame-sm:gap-1',
                open ? 'hover:bg-(--g-fg)/6' : 'cursor-default',
                paying && 'bg-(--g-success)/25',
                push && 'bg-(--g-fg)/8',
                mult === 0 && 'opacity-45',
                z.className,
              )}
            >
              <span
                className={cn(
                  'text-center text-(length:--g-text-xs) font-semibold uppercase [line-height:var(--tw-leading,var(--g-lh-xs))] frame-sm:text-(length:--g-text-base) frame-sm:[line-height:var(--tw-leading,var(--g-lh-base))]',
                  paying ? 'text-(--g-success)' : 'text-(--g-fg)',
                )}
              >
                {z.label}
              </span>
              <span className="text-(length:--g-text-2xs) font-medium text-(--g-muted) tabular-nums frame-sm:text-(length:--g-text-sm) frame-sm:[line-height:var(--tw-leading,var(--g-lh-sm))]">
                {paying ? `${mult}x` : z.sub}
              </span>
              {stake > 0 ? (
                <motion.span
                  key={stake}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 520, damping: 24 }}
                  className={cn(
                    'rounded-full px-1.5 py-0.5 text-(length:--g-text-2xs) leading-none font-bold tabular-nums frame-sm:px-2 frame-sm:text-(length:--g-text-xs)',
                    paying
                      ? 'bg-(--g-success) text-(--g-success-fg)'
                      : 'bg-(--g-bg)/80 text-(--g-fg)',
                  )}
                >
                  {paying ? `+$${formatMoney(stake * mult)}` : `$${formatMoney(stake)}`}
                </motion.span>
              ) : null}
            </GameButton>
          );
        })}
      </div>
    </div>
  );
}

const BEAD: Record<TeenPattiWinner, { label: string; className: string }> = {
  a: { label: 'A', className: 'bg-(--g-info) text-white' },
  b: { label: 'B', className: 'bg-(--g-danger) text-white' },
  tie: { label: 'T', className: 'bg-(--g-accent) text-white' },
};

/** The latest rounds' winners as A / B / T beads, oldest first; a new one pops in at the end. */
function Road() {
  const reduce = useReducedMotion();
  const road = useTeenPattiStore((s) => s.road);
  const beads = [...road].reverse();

  return (
    <div className="flex min-h-7 w-full max-w-[420px] flex-wrap content-center items-center gap-0.5 rounded-(--g-radius) bg-(--g-surface)/80 px-2 py-1.5">
      {beads.length === 0 ? (
        <span className="w-full text-center text-(length:--g-text-2xs) text-(--g-muted)">Winners show here</span>
      ) : (
        beads.map((r) => (
          <motion.span
            key={r.id}
            title={winnerLabel(r.winner)}
            initial={reduce ? false : { scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 520, damping: 22 }}
            className={cn('grid size-3.5 place-items-center rounded-full text-[8px] leading-none font-black', BEAD[r.winner].className)}
          >
            {BEAD[r.winner].label}
          </motion.span>
        ))
      )}
    </div>
  );
}

/** The status under the table: the betting window's countdown to the tenth, over a bar that runs out with it. */
function RoundStatus() {
  const reduce = useReducedMotion();
  const phase = useTeenPattiStore((s) => s.phase);
  const endsAt = useTeenPattiStore((s) => s.phaseEndsAt);
  const outcome = useTeenPattiStore((s) => s.outcome);
  const totalStake = useTeenPattiStore((s) => s.totalStake);
  const clearBets = useTeenPattiStore((s) => s.clearBets);
  const timeLeft = useTimeLeft(phase === 'betting' ? endsAt : null);
  const betting = phase === 'betting' && endsAt !== null;

  const status = betting
    ? `Starts in ${timeLeft.toFixed(1)}s`
    : phase === 'result' && outcome
      ? outcome.winner === 'tie'
        ? `Tie · ${HAND_LABEL[outcome.rankA]} each`
        : `${winnerLabel(outcome.winner)} wins with ${HAND_LABEL[outcome.winner === 'a' ? outcome.rankA : outcome.rankB]}`
      : 'Wait for next round';

  return (
    <div className="relative mt-auto flex w-full flex-col gap-2">
      <div className="flex min-h-8 items-center justify-between gap-3">
        <span className="text-(length:--g-text-sm) font-bold text-(--g-fg) tabular-nums [line-height:var(--tw-leading,var(--g-lh-sm))]">
          {status}
        </span>
        {phase === 'betting' && totalStake > 0 ? (
          <GameButton variant="ghost" size="sm" onClick={clearBets}>
            Clear bets · ${formatMoney(totalStake)}
          </GameButton>
        ) : null}
      </div>
      <div className="h-1 w-full overflow-hidden rounded-full bg-(--g-fg)/8">
        {/* Mounts as each window opens (the loop starts with the stage), so it runs the full window */}
        {betting ? (
          <motion.div
            key={endsAt}
            className="h-full w-full origin-left rounded-full bg-(--g-accent)"
            initial={{ scaleX: 1 }}
            animate={{ scaleX: 0 }}
            transition={{ duration: reduce ? 0 : BET_MS / 1000, ease: 'linear' }}
          />
        ) : null}
      </div>
    </div>
  );
}

export function TeenPattiStage() {
  const isAuthed = useGameAuthed();
  const phase = useTeenPattiStore((s) => s.phase);
  const handA = useTeenPattiStore((s) => s.handA);
  const handB = useTeenPattiStore((s) => s.handB);
  const dealt = useTeenPattiStore((s) => s.dealt);
  const outcome = useTeenPattiStore((s) => s.outcome);
  const lastResult = useTeenPattiStore((s) => s.lastResult);
  const placeBet = useTeenPattiStore((s) => s.placeBet);
  const [authOpen, setAuthOpen] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const origins = useDealOrigins(stageRef, deckRef);

  const handlePlace = (key: TeenPattiBetKey) => {
    if (!isAuthed) {
      setAuthOpen(true);
      return;
    }
    placeBet(key);
  };

  // A's cards are turned 1st, 3rd and 5th; B's 2nd, 4th and 6th.
  const shownA = Math.ceil(dealt / 2);
  const shownB = Math.floor(dealt / 2);
  const handState = (side: TeenPattiSide) =>
    !outcome || outcome.winner === 'tie' ? 'none' : outcome.winner === side ? 'win' : 'dim';

  const showResult = phase === 'result' && lastResult !== null;
  const kind = lastResult?.kind ?? 'loss';
  const net = lastResult ? lastResult.payout - lastResult.totalStake : 0;

  return (
    <>
      <div ref={stageRef} className="relative flex w-full flex-1 flex-col items-center gap-3 frame-sm:gap-4">
        <Mandala className="top-[38%] -left-[190px] -translate-y-1/2 frame-sm:-left-[230px]" />
        <Mandala className="top-[38%] -right-[190px] -translate-y-1/2 frame-sm:-right-[230px]" />
        <Deck ref={deckRef} />

        <div className="relative flex w-full max-w-[620px] items-start justify-between gap-3 px-1 pt-4 frame-sm:px-6 frame-sm:pt-5">
          <Hand side="a" cards={handA} shown={shownA} state={handState('a')} origins={origins?.a} />
          <Hand side="b" cards={handB} shown={shownB} state={handState('b')} origins={origins?.b} />
        </div>

        <div
          aria-hidden
          className="relative -my-1 font-serif text-(length:--g-text-lg) font-bold tracking-[0.18em] whitespace-nowrap text-(--g-fg)/10 select-none frame-sm:text-(length:--g-text-2xl)"
        >
          ♦♦♦♦ TEEN PATTI ♦♦♦♦
        </div>

        <BetTable onPlace={handlePlace} />
        <Road />
        <RoundStatus />
      </div>

      <StageResultToast
        show={showResult}
        resultKey={`${lastResult?.winner}-${lastResult?.payout}-${lastResult?.totalStake}-${handA[0]?.id}`}
        tone={kind}
        label={lastResult ? winnerLabel(lastResult.winner) : ''}
        value={`${net > 0 ? '+' : net < 0 ? '−' : '±'}$${formatMoney(Math.abs(net))}`}
      />

      <AuthPromptHost open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
