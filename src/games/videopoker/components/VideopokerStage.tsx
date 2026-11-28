import { useState } from 'react';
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
  formatMultiplier,
  useGameAuthed,
  type DepthTone,
} from '../../core';
import { useVideopokerStore } from '../store/videopokerStore';
import type { VideopokerCard } from '../types';
import {
  HAND_LABEL,
  HAND_ORDER,
  HAND_SHORT_LABEL,
  HAND_SIZE,
  PAYOUT,
  rankLabel,
} from '../utils/videopoker';

/** READY / CHOOSING HOLDS / WIN / PUSH / NO PAY pill for the stage header. */
export function VideopokerStatus() {
  const status = useVideopokerStore((s) => s.status);
  const lastResult = useVideopokerStore((s) => s.lastResult);
  if (status === 'choosing') {
    return (
      <StageStatus tone="info" live>
        Choosing holds
      </StageStatus>
    );
  }
  if (!lastResult) return <StageStatus>Ready</StageStatus>;
  if (lastResult.kind === 'win') return <StageStatus tone="gold">Win</StageStatus>;
  if (lastResult.kind === 'push') return <StageStatus tone="info">Push</StageStatus>;
  return <StageStatus tone="loss">No pay</StageStatus>;
}

interface CardSlotProps {
  index: number;
  card: VideopokerCard | null;
  held: boolean;
  disabled: boolean;
  dealing: boolean;
  onToggleHold: () => void;
}

/** One card on its own, with the HELD plaque above and the hold button below. */
function CardSlot({ index, card, held, disabled, dealing, onToggleHold }: CardSlotProps) {
  const interactive = !disabled && card != null;
  return (
    <div className="relative flex min-w-0 flex-col items-center gap-2 pt-8 frame-sm:gap-3 frame-sm:pt-9">
      <AnimatePresence>
        {held ? (
          <motion.div
            key="held"
            className="pointer-events-none absolute top-0 z-10"
            initial={{ opacity: 0, y: 10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.85, transition: { duration: 0.12 } }}
            transition={{ type: 'spring', stiffness: 520, damping: 24 }}
          >
            <Tile3D
              as="div"
              tone="gold"
              lift={3}
              radius={6}
              className="px-2 py-1 text-(length:--g-text-2xs) font-bold uppercase tracking-[0.06em] text-(--g-gold-fg) frame-sm:px-3 frame-sm:text-(length:--g-text-2xs)"
            >
              {/* slot art: ~3:1 plaque (e.g. 240x80) behind the label */}
              <GameAsset
                slot="videopoker-held"
                fit="cover"
                className="pointer-events-none absolute inset-0 size-full rounded-[inherit]"
                fallback={null}
              />
              <span className="relative">Held</span>
            </Tile3D>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={onToggleHold}
        disabled={!interactive}
        whileTap={interactive ? { scale: 0.95 } : undefined}
        aria-label={card ? `${held ? 'Release' : 'Hold'} card ${index + 1}` : 'Empty card slot'}
        className={cn(
          // Sets the card's size: the column's width, at most 56px on a phone / 103px from sm up.
          'relative w-full max-w-14 rounded-[10px] outline-offset-4 focus-visible:outline-2 focus-visible:outline-(--g-fg) frame-sm:max-w-[103px]',
          interactive ? 'cursor-pointer' : 'cursor-default',
        )}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={card?.id ?? 'back'}
            exit={{ opacity: 0, y: 14, transition: { duration: 0.16 } }}
          >
            {card ? (
              <FlipCard3D
                size="hand"
                enter={dealing ? 'deal' : 'flip'}
                from={{ x: 0, y: -80 }}
                delay={index * 0.09}
                state={held ? 'held' : 'none'}
                rank={rankLabel(card.rank)}
                suit={card.suit}
              />
            ) : (
              <PlayingCardBack size="hand" />
            )}
          </motion.div>
        </AnimatePresence>
      </motion.button>

      <Tile3D
        tone={held ? 'gold' : 'neutral'}
        lift={4}
        radius={8}
        state={!interactive ? 'dim' : held ? 'pressed' : 'idle'}
        aria-pressed={held}
        disabled={!interactive}
        onClick={onToggleHold}
        className={cn(
          'h-7 w-full max-w-24 text-[calc(var(--g-text-2xs)*0.9)] font-bold uppercase tracking-[0.06em] frame-sm:h-8 frame-sm:text-(length:--g-text-2xs)',
          held ? 'text-(--g-gold-fg)' : 'text-(--g-fg)',
          !card && 'invisible',
        )}
      >
        {/* slot art: ~3:1 button face (e.g. 288x96), data { held } */}
        <GameAsset
          slot="videopoker-hold-button"
          data={{ held }}
          fit="cover"
          className="pointer-events-none absolute inset-0 size-full rounded-[inherit]"
          fallback={null}
        />
        <span className="relative">{held ? 'Held' : 'Hold'}</span>
      </Tile3D>
    </div>
  );
}

/** Extruded banner above the hand: result, or what to do next. */
function RankBanner({
  tone,
  title,
  sub,
  bannerKey,
}: {
  tone: DepthTone;
  title: string;
  sub: string;
  bannerKey: string;
}) {
  const text =
    tone === 'gold' || tone === 'success' || tone === 'info'
      ? 'text-(--g-gold-fg)'
      : tone === 'danger'
        ? 'text-(--g-primary-fg)'
        : 'text-(--g-fg)';
  return (
    <motion.div
      key={bannerKey}
      initial={{ opacity: 0, y: -10, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 420, damping: 26 }}
    >
      <Tile3D
        as="div"
        tone={tone}
        lift={6}
        radius={14}
        className={cn('flex min-w-[156px] flex-col items-center gap-0.5 px-4 py-1.5 frame-sm:min-w-[320px] frame-sm:px-8 frame-sm:py-2.5', text)}
      >
        <span className="relative font-(family-name:--g-font-heading) text-(length:--g-text-lg) font-bold uppercase leading-none tracking-wide frame-sm:text-(length:--g-text-3xl)">
          {title}
        </span>
        <span className="relative text-[calc(var(--g-text-2xs)*0.9)] font-bold uppercase tracking-[0.06em] opacity-75 frame-sm:text-(length:--g-text-2xs)">{sub}</span>
      </Tile3D>
    </motion.div>
  );
}

export function VideopokerStage() {
  const isAuthed = useGameAuthed();
  const status = useVideopokerStore((s) => s.status);
  const hand = useVideopokerStore((s) => s.hand);
  const holds = useVideopokerStore((s) => s.holds);
  const bet = useVideopokerStore((s) => s.bet);
  const lastResult = useVideopokerStore((s) => s.lastResult);
  const toggleHold = useVideopokerStore((s) => s.toggleHold);

  const [authOpen, setAuthOpen] = useState(false);

  const isChoosing = status === 'choosing';
  const showResult = status === 'idle' && lastResult != null;
  const isWin = lastResult?.kind === 'win';
  const isPush = lastResult?.kind === 'push';

  const slots: (VideopokerCard | null)[] = Array.from(
    { length: HAND_SIZE },
    (_, i) => hand[i] ?? null,
  );

  const handleToggleHold = (idx: number) => {
    if (!isAuthed) {
      setAuthOpen(true);
      return;
    }
    if (!isChoosing) return;
    toggleHold(idx);
  };

  const heldCount = holds.filter(Boolean).length;
  const subtitle = isChoosing
    ? heldCount > 0
      ? `${heldCount} card${heldCount === 1 ? '' : 's'} held — tap Draw to replace the rest`
      : 'Tap cards to hold them, then Draw to redraw the rest'
    : showResult && lastResult
      ? `${HAND_LABEL[lastResult.handRank]} · pays ${formatMultiplier(lastResult.multiplier)}`
      : 'Place a bet and Deal to begin';

  const banner =
    showResult && lastResult
      ? {
          tone: (isWin ? 'gold' : isPush ? 'info' : 'neutral') as DepthTone,
          title: isPush ? 'Push' : HAND_LABEL[lastResult.handRank],
          sub: isWin
            ? `Pays ${formatMultiplier(lastResult.multiplier)}`
            : isPush
              ? 'Bet returned'
              : 'Better luck next hand',
        }
      : isChoosing
        ? { tone: 'accent' as DepthTone, title: 'Choose your holds', sub: `Bet $${formatMoney(bet)}` }
        : { tone: 'neutral' as DepthTone, title: 'Jacks or Better', sub: 'Deal to begin' };

  return (
    <>
      <div className="relative flex w-full max-w-[640px] flex-col items-center gap-3 frame-sm:gap-5">
        <RankBanner
          bannerKey={`${banner.title}-${banner.sub}`}
          tone={banner.tone}
          title={banner.title}
          sub={banner.sub}
        />

        <div className="grid w-full grid-cols-5 gap-1 frame-sm:gap-3">
          {slots.map((card, i) => (
            <CardSlot
              key={i}
              index={i}
              card={card}
              held={holds[i] ?? false}
              disabled={!isChoosing}
              dealing={isChoosing}
              onToggleHold={() => handleToggleHold(i)}
            />
          ))}
        </div>

        <GameParagraph variant="hint" className="flex min-h-6 max-w-[480px] items-center text-center">
          {subtitle}
        </GameParagraph>

        {/* paytable: glass strip, the winning row is raised. Columns follow the
            strip's own width so "Straight" always fits: 3 × 3 until five cells
            get ~60px each, nine once they get ~55px (no letter-spacing there). */}
        <div className="@container g-glass w-full rounded-(--g-radius-lg) p-2 frame-sm:p-3">
          <ul className="grid grid-cols-3 gap-1 @min-[320px]:grid-cols-5 @min-[544px]:grid-cols-9 frame-sm:gap-1.5">
            {HAND_ORDER.map((rank) => {
              const active = showResult && lastResult != null && lastResult.handRank === rank;
              return (
                <li key={rank} className={cn('min-w-0', active && 'z-10')}>
                  <Tile3D
                    as="div"
                    tone={active ? 'gold' : 'neutral'}
                    lift={active ? 4 : 0}
                    radius={8}
                    state={active ? 'idle' : 'dim'}
                    className={cn(
                      'flex flex-col items-center justify-center gap-0.5 px-0 py-1.5 text-center transition-transform duration-300',
                      active ? '-translate-y-1.5 text-(--g-gold-fg)' : 'text-(--g-fg) shadow-none',
                    )}
                    style={active ? undefined : { boxShadow: 'none', background: 'color-mix(in oklab, var(--g-fg) 4%, transparent)' }}
                  >
                    <span className="relative max-w-full truncate text-[calc(var(--g-text-2xs)*0.9)] font-bold uppercase tracking-[0.06em] opacity-75 @min-[544px]:tracking-normal">
                      {HAND_SHORT_LABEL[rank]}
                    </span>
                    <span className="relative text-(length:--g-text-xs) font-bold tabular-nums leading-none">{PAYOUT[rank]}x</span>
                  </Tile3D>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <StageResultToast
        show={showResult}
        resultKey={`${lastResult?.kind}-${lastResult?.handRank}-${lastResult?.multiplier}`}
        tone={isWin ? 'win' : isPush ? 'push' : 'loss'}
        label={isWin ? 'Cashed out' : isPush ? 'Bet returned' : 'No payout'}
        value={`${isWin || isPush ? '+' : '−'}$${formatMoney(lastResult?.amount ?? 0)}`}
        detail={isWin ? `@ ${formatMultiplier(lastResult?.multiplier ?? 0)}` : undefined}
      />

      <AuthPromptHost open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
