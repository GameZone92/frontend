import { useId, useState, type MouseEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AuthPromptHost,
  FlipCard3D,
  GameAsset,
  GameParagraph,
  StageResultToast,
  StageStatus,
  Tile3D,
  cn,
  formatMoney,
  useGameAuthed,
  type DepthTone,
} from '../../core';
import { useBaccaratStore } from '../store/baccaratStore';
import type { BaccaratBetKey, BaccaratCard } from '../types';
import { MULTIPLIER, handValue, outcomeLabel, rankLabel } from '../utils/baccarat';
import { StakeChips } from './StakeChips';

/** READY / DEALING / PLAYER / BANKER / TIE pill for the stage header. */
export function BaccaratStatus() {
  const status = useBaccaratStore((s) => s.status);
  const lastResult = useBaccaratStore((s) => s.lastResult);
  if (status === 'dealing') {
    return (
      <StageStatus tone="info" live>
        Dealing
      </StageStatus>
    );
  }
  if (!lastResult) return <StageStatus>Ready</StageStatus>;
  const tone =
    lastResult.kind === 'win' ? 'gold' : lastResult.kind === 'push' ? 'info' : 'loss';
  const label =
    lastResult.outcome === 'tie' ? 'Tie' : lastResult.outcome === 'player' ? 'Player' : 'Banker';
  return <StageStatus tone={tone}>{label}</StageStatus>;
}

/** Faint embossed inscription on a curved baseline (token-tinted). */
function TableInscription() {
  const id = useId();
  const arc = `bc-arc-${id}`;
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
        letterSpacing: '0.34em',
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
        BACCARAT
      </textPath>
    </text>
  );
  return (
    <svg
      aria-hidden
      viewBox="0 0 600 70"
      className="pointer-events-none h-[48px] w-full max-w-[460px] select-none frame-sm:h-[60px]"
    >
      <defs>
        <path id={arc} d="M 60 12 Q 300 58 540 12" fill="none" />
      </defs>
      {/* embossed shade: follows the edge / shadow dials, hidden by flat skins */}
      <g
        className="g-deco"
        style={{ transform: 'translate(calc(1px * var(--g-edge-scale, 1)), calc(2px * var(--g-edge-scale, 1)))' }}
      >
        {text(shade)}
      </g>
      {text(fill, true)}
    </svg>
  );
}

const TOTAL_TONE = {
  empty: 'bg-[color-mix(in_oklab,var(--g-bg)_30%,transparent)] text-(--g-muted)',
  normal: 'bg-[color-mix(in_oklab,var(--g-bg)_35%,transparent)] text-(--g-fg)',
  natural: 'bg-(--g-gold) text-(--g-gold-fg)',
} as const;

/** Label plaque with the hand total, extruded from the felt. */
function Plaque({
  label,
  tone,
  total,
  natural,
  state,
}: {
  label: string;
  tone: DepthTone;
  total: number | null;
  natural: boolean;
  state: 'idle' | 'dim';
}) {
  const text = tone === 'neutral' || tone === 'danger' || tone === 'info' ? 'text-(--g-fg)' : 'text-(--g-gold-fg)';
  return (
    <Tile3D
      as="div"
      tone={tone}
      lift={4}
      radius={10}
      state={state}
      className={cn('flex h-10 items-center gap-2.5 pl-3.5 pr-1.5 frame-sm:h-11', tone === 'info' ? 'text-(--g-gold-fg)' : text)}
    >
      {/* slot art: ~3.5:1 (e.g. 280x80), behind the label and total */}
      <GameAsset
        slot="baccarat-plaque"
        data={{ label, tone }}
        fit="cover"
        className="pointer-events-none absolute inset-0 size-full rounded-[inherit]"
        fallback={null}
      />
      <span className="relative text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-bold uppercase tracking-[0.06em] frame-sm:text-(length:--g-text-sm) frame-sm:[line-height:var(--tw-leading,var(--g-lh-sm))]">{label}</span>
      <span
        className={cn(
          'relative grid h-7 min-w-8 place-items-center rounded-md px-1.5 shadow-[inset_0_2px_3px_oklch(0_0_0/calc(0.4*var(--g-shadow,1)))] frame-sm:h-8 frame-sm:min-w-9',
          total == null ? TOTAL_TONE.empty : natural ? TOTAL_TONE.natural : TOTAL_TONE.normal,
        )}
      >
        <motion.span
          key={total ?? 'none'}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 520, damping: 22 }}
          className="font-(family-name:--g-font-heading) text-(length:--g-text-lg) font-bold leading-none tabular-nums frame-sm:text-(length:--g-text-xl)"
        >
          {total ?? '—'}
        </motion.span>
      </span>
    </Tile3D>
  );
}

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

function HandRow({ cards, dim }: { cards: BaccaratCard[]; dim: boolean }) {
  const mid = (cards.length - 1) / 2;
  return (
    <div className="relative flex h-[116px] min-w-[104px] items-center justify-center frame-sm:h-[160px] frame-sm:min-w-[140px]">
      {cards.length === 0 ? <GhostSlots /> : null}
      <div className="flex items-center">
        <AnimatePresence mode="popLayout">
          {cards.map((c, i) => {
            const off = i - mid;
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
                    from={{ x: 0, y: -72 }}
                    state={dim ? 'dim' : 'none'}
                    rank={rankLabel(c.rank)}
                    suit={c.suit}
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

function HandColumn({
  label,
  tone,
  cards,
  winner,
  loser,
}: {
  label: string;
  tone: DepthTone;
  cards: BaccaratCard[];
  winner: boolean;
  loser: boolean;
}) {
  const total = cards.length === 0 ? null : handValue(cards);
  return (
    <div
      className={cn(
        'flex min-w-0 flex-1 flex-col items-center gap-2 transition-transform duration-500 frame-sm:gap-3',
        winner && '-translate-y-2',
      )}
    >
      <Plaque
        label={label}
        tone={winner ? 'success' : tone}
        total={total}
        natural={total != null && total >= 8 && cards.length === 2}
        state={loser ? 'dim' : 'idle'}
      />
      <HandRow cards={cards} dim={loser} />
    </div>
  );
}

interface BetPadProps {
  padKey: BaccaratBetKey;
  label: string;
  payoutLabel: string;
  stake: number;
  winner: boolean;
  loser: boolean;
  disabled: boolean;
  tone: DepthTone;
  textClass: string;
  onPlace: () => void;
  onRemove: () => void;
}

/** Bevelled bet pad on the felt, with its stake stacked on top. */
function BetPad({
  padKey,
  label,
  payoutLabel,
  stake,
  winner,
  loser,
  disabled,
  tone,
  textClass,
  onPlace,
  onRemove,
}: BetPadProps) {
  const handleContext = (e: MouseEvent) => {
    e.preventDefault();
    if (disabled) return;
    if (stake > 0) onRemove();
  };

  return (
    <div className="relative pt-7">
      {stake > 0 ? (
        <div className="pointer-events-none absolute right-2 top-7 z-10 -translate-y-full pb-0 frame-sm:right-4" style={{ marginTop: 14 }}>
          <StakeChips amount={stake} size={36} gap={4} />
        </div>
      ) : null}
      <Tile3D
        tone={tone}
        lift={winner ? 9 : 7}
        radius={12}
        state={winner ? 'idle' : loser && stake > 0 ? 'sunk' : disabled || loser ? 'dim' : 'idle'}
        onClick={onPlace}
        onContextMenu={handleContext}
        disabled={disabled}
        aria-label={`${label} bet, pays ${payoutLabel}${stake > 0 ? `, staked $${formatMoney(stake)}` : ''}`}
        className={cn(
          'flex h-12 w-full flex-col items-center justify-center gap-0.5 frame-sm:h-24 frame-sm:gap-1',
          textClass,
          winner && '-translate-y-2 outline-3 outline-offset-2 outline-(--g-gold)',
          stake > 0 && !winner && !loser && 'outline-2 outline-offset-2 outline-(--g-fg)/55',
        )}
      >
        {/* slot art: ~2.3:1 (e.g. 360x200), behind the label; the pad keeps its tone */}
        <GameAsset
          slot={`baccarat-pad-${padKey}`}
          data={{ label, tone, stake }}
          fit="cover"
          className="pointer-events-none absolute inset-0 size-full rounded-[inherit]"
          fallback={null}
        />
        <span className="relative text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))] font-bold uppercase tracking-[0.06em] frame-sm:text-(length:--g-text-base) frame-sm:[line-height:var(--tw-leading,var(--g-lh-base))]">{label}</span>
        <span className="relative text-(length:--g-text-2xs) font-semibold tabular-nums opacity-80 frame-max-sm:sr-only frame-sm:text-(length:--g-text-xs) frame-sm:[line-height:var(--tw-leading,var(--g-lh-xs))]">
          {payoutLabel}
        </span>
      </Tile3D>
    </div>
  );
}

export function BaccaratStage() {
  const isAuthed = useGameAuthed();
  const status = useBaccaratStore((s) => s.status);
  const bets = useBaccaratStore((s) => s.bets);
  const totalStake = useBaccaratStore((s) => s.totalStake);
  const visiblePlayerHand = useBaccaratStore((s) => s.visiblePlayerHand);
  const visibleBankerHand = useBaccaratStore((s) => s.visibleBankerHand);
  const lastResult = useBaccaratStore((s) => s.lastResult);
  const placeBet = useBaccaratStore((s) => s.placeBet);
  const removeBet = useBaccaratStore((s) => s.removeBet);

  const [authOpen, setAuthOpen] = useState(false);

  const isDealing = status === 'dealing';
  const showResult = status === 'idle' && lastResult != null;

  const winningKeys = new Set<BaccaratBetKey>(
    lastResult?.winningBets.map((b) => b.key) ?? [],
  );

  const handlePlace = (key: BaccaratBetKey) => {
    if (!isAuthed) {
      setAuthOpen(true);
      return;
    }
    placeBet(key);
  };
  const handleRemove = (key: BaccaratBetKey) => {
    if (!isAuthed) return;
    removeBet(key);
  };

  const subtitle = isDealing
    ? 'Cards on the way…'
    : showResult && lastResult
      ? `${outcomeLabel(lastResult.outcome)} · Player ${lastResult.playerTotal} vs Banker ${lastResult.bankerTotal}`
      : totalStake > 0
        ? `$${formatMoney(totalStake)} on the felt — Deal when ready`
        : 'Click Player · Tie · Banker to stack chips, then Deal';

  const kind = lastResult?.kind ?? 'loss';
  const net =
    kind === 'win' || kind === 'push'
      ? (lastResult?.payout ?? 0)
      : (lastResult?.totalStake ?? 0);

  const outcome = showResult ? lastResult?.outcome : undefined;
  const handState = (side: 'player' | 'banker') => ({
    winner: outcome === side || outcome === 'tie',
    loser: outcome != null && outcome !== side && outcome !== 'tie',
  });
  const padState = (key: BaccaratBetKey) => ({
    winner: showResult && winningKeys.has(key),
    loser: showResult && !winningKeys.has(key),
  });

  const pads: {
    key: BaccaratBetKey;
    label: string;
    payout: string;
    tone: DepthTone;
    text: string;
  }[] = [
    { key: 'player', label: 'Player', payout: `${MULTIPLIER.player.toFixed(2)}× · 1:1`, tone: 'info', text: 'text-(--g-gold-fg)' },
    { key: 'tie', label: 'Tie', payout: `${MULTIPLIER.tie.toFixed(2)}× · 8:1`, tone: 'success', text: 'text-(--g-success-fg)' },
    { key: 'banker', label: 'Banker', payout: `${MULTIPLIER.banker.toFixed(2)}× · 1:1*`, tone: 'danger', text: 'text-(--g-primary-fg)' },
  ];

  return (
    <>
      <div className="relative flex w-full max-w-[640px] flex-col items-center">
        <div className="flex w-full items-start justify-center gap-3 frame-sm:gap-8">
          <HandColumn
            label="Player"
            tone="neutral"
            cards={visiblePlayerHand}
            {...handState('player')}
          />
          <HandColumn
            label="Banker"
            tone="neutral"
            cards={visibleBankerHand}
            {...handState('banker')}
          />
        </div>

        <TableInscription />

        <div className="grid w-full max-w-[540px] grid-cols-3 gap-2 frame-sm:gap-4">
          {pads.map((p) => (
            <BetPad
              key={p.key}
              padKey={p.key}
              label={p.label}
              payoutLabel={p.payout}
              stake={bets[p.key]}
              disabled={isDealing}
              tone={p.tone}
              textClass={p.text}
              onPlace={() => handlePlace(p.key)}
              onRemove={() => handleRemove(p.key)}
              {...padState(p.key)}
            />
          ))}
        </div>

        <GameParagraph variant="caption" className="mt-3">
          * Banker carries a 5% commission
        </GameParagraph>

        <GameParagraph variant="hint" className="mt-2 flex min-h-8 max-w-[520px] items-center text-center">
          {subtitle}
        </GameParagraph>
      </div>

      <StageResultToast
        show={showResult}
        resultKey={`${lastResult?.outcome}-${lastResult?.playerTotal}-${lastResult?.bankerTotal}-${lastResult?.payout}`}
        tone={kind}
        label={lastResult ? outcomeLabel(lastResult.outcome) : ''}
        value={`${kind === 'win' ? '+' : kind === 'push' ? '±' : '−'}$${formatMoney(net)}`}
      />

      <AuthPromptHost open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
