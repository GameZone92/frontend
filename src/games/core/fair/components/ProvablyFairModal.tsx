import { useCallback, useEffect, useState, type ReactNode } from 'react';

import { cn } from '../../lib/cn';
import { GameAsset } from '../../skin';
import { GameHeading } from '../../ui/GameHeading';
import { GameModal } from '../../ui/GameModal';
import { GameParagraph } from '../../ui/GameParagraph';
import { GameTabs } from '../../ui/GameTabs';
import { GameTag } from '../../ui/GameTag';
import { CardsIcon, ChartIcon, CoinIcon, SparkIcon } from '../../ui/icons';
import { formatMoney, formatMultiplier } from '../../utils/format';
import { isDemoSession } from '../../platform';
import { fetchRevealedServerSeed } from '../remoteSeeds';
import { useFairRoundStore } from '../roundStore';
import { useFairSeedStore } from '../seedStore';
import type { FairRoundSnapshot, FairSeedInfo } from '../types';
import { CopyIconButton } from './CopyIconButton';
import { FairResultFrame } from './FairResultFrame';
import { FairSeedsTab } from './FairSeedsTab';
import { FairVerifyTab, type FairVerification } from './FairVerifyTab';
import { Brand } from '@/landing/components/Brand';

/**
 * The revealed server seed of a bet's pair, or null while the pair is active:
 * Demo mode: local seed store on this device.
 * Signed-in users: strictly fetched from the backend database.
 */
function useRevealedServerSeed(seeds: FairSeedInfo | null, isRoundActive = false) {
  const isDemo = isDemoSession();
  const local = useFairSeedStore((s) =>
    seeds && isDemo && !isRoundActive ? s.revealServerSeed(seeds.serverSeedHash) : null,
  );
  const [remote, setRemote] = useState<string | null>(null);

  useEffect(() => {
    // In demo mode or while an active round is in progress, server seed must NOT be queried/revealed
    if (isDemoSession() || isRoundActive) return;
    if (!seeds || seeds.serverSeed) return;
    let cancelled = false;
    // For authenticated/signed-in users: strictly query backend database
    fetchRevealedServerSeed(seeds.serverSeedHash)
      .then((seed) => {
        if (!cancelled && seed) setRemote(seed);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [seeds, isRoundActive]);

  return { revealed: isRoundActive ? null : (seeds?.serverSeed ?? (isDemo ? local : remote)), setRemote };
}

export interface ProvablyFairModalProps {
  snapshot: FairRoundSnapshot;
  open: boolean;
  onClose: () => void;
}

type Tab = 'seeds' | 'verify';
const TABS = [
  { id: 'seeds' as const, label: 'Seeds' },
  { id: 'verify' as const, label: 'Verify' },
];

/** `{ date: 'October 9, 2026', time: '11:09 AM' }` */
function formatPlacedAt(ts: number): { date: string; time: string } {
  const d = new Date(ts);
  return {
    date: d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    time: d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
  };
}

/** One money figure: a column on wide screens, a label | value row on phones. */
function Stat({ label, icon, value, tone }: { label: string; icon: ReactNode; value: string; tone?: string }) {
  return (
    <div className="flex flex-col gap-1.5 px-5 first:pl-1 last:pr-1 frame-max-sm:flex-row frame-max-sm:items-center frame-max-sm:justify-between frame-max-sm:gap-3 frame-max-sm:px-1 frame-max-sm:py-3">
      <span className="text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold text-(--g-muted)">
        {label}
      </span>
      <span
        className={cn(
          'inline-flex items-center gap-1.5 whitespace-nowrap text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))] font-bold tabular-nums text-(--g-fg)/85',
          tone,
        )}
      >
        <span className="flex size-4 shrink-0 items-center justify-center text-(--g-gold)">{icon}</span>
        {value}
      </span>
    </div>
  );
}

/**
 * Bet details dialog: the money line, the round drawn as one frame, then the
 * provably fair section. While the bet's seed pair is active its server seed is
 * secret, so the section shows the committed seeds and a Rotate button; once
 * the pair is rotated it shows the Seeds / Verify tabs, and a verified replay
 * is drawn right under the original so the two can be compared.
 */
export function ProvablyFairModal({ snapshot, open, onClose }: ProvablyFairModalProps) {
  const [tab, setTab] = useState<Tab>('seeds');
  const [verification, setVerification] = useState<FairVerification | null>(null);
  const onVerification = useCallback((v: FairVerification | null) => setVerification(v), []);

  const isRoundActive =
    (snapshot.result as any)?.status === 'active' ||
    (snapshot as any)?.status === 'active' ||
    Boolean((snapshot.result as any)?.levels && !snapshot.complete && (snapshot.result as any)?.status !== 'settled');

  const effectiveSeeds = snapshot.seeds && isRoundActive
    ? { ...snapshot.seeds, serverSeed: null }
    : snapshot.seeds;

  const { revealed, setRemote } = useRevealedServerSeed(effectiveSeeds, isRoundActive);

  const handleServerSeedRevealed = useCallback((seed: string) => {
    setRemote(seed);
    if (snapshot.id) {
      const stored = useFairRoundStore.getState().rounds[snapshot.id];
      if (stored && stored.seeds) {
        stored.seeds = { ...stored.seeds, serverSeed: seed };
        useFairRoundStore.getState().put(stored);
      }
    }
  }, [setRemote, snapshot.id]);

  const placedAt = formatPlacedAt(snapshot.placedAt);

  const payoutTone =
    Number(snapshot.payout) > 0
      ? 'text-(--g-success)'
      : snapshot.outcome === 'loss'
        ? 'text-(--g-danger)'
        : undefined;

  return (
    <GameModal open={open} onClose={onClose} size="lg" className="max-w-140 max-h-[calc(100dvh-2rem)] overflow-y-auto">
      <div className="flex flex-col gap-5 pt-4">
        {/* title: the side padding keeps it clear of the dialog's close button; on
            narrow screens the bet id and its copy button wrap onto a second line */}
        <div className="flex flex-col items-center gap-3 text-center">
          <GameHeading
            as="h2"
            variant="panel"
            className="flex max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-1 px-7 text-(length:--g-text-xl) [line-height:var(--tw-leading,var(--g-lh-xl))]"
          >
            <span className="inline-flex items-center gap-2">
              <span className="flex size-6 shrink-0 items-center justify-center text-(--g-fg)">
                <GameAsset
                  slot={`game-logo-${snapshot.gameId}`}
                  className="size-6"
                  fallback={<CardsIcon className="size-5" />}
                />
              </span>
              {snapshot.gameName}:
            </span>
            <span className="inline-flex min-w-0 max-w-full items-center gap-1">
              <span className="min-w-0 font-semibold text-(--g-muted) wrap-anywhere">{snapshot.betId}</span>
              <CopyIconButton value={snapshot.betId} label="Copy bet id" className="shrink-0" />
            </span>
          </GameHeading>
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))] text-(--g-fg)/85">
            <span className="font-semibold">Placed by:</span>
            <span className="inline-flex items-center gap-1.5 rounded-(--g-radius) bg-(--g-surface-2) px-2.5 py-1 font-semibold text-(--g-fg)">
              <SparkIcon className="size-3.5 text-(--g-muted)" />
              {snapshot.placedBy ?? 'Guest'}
            </span>
            {/* wraps between the date and the time, never inside the time */}
            <span>
              <span className="whitespace-nowrap">on {placedAt.date}</span>{' '}
              <span className="whitespace-nowrap">({placedAt.time})</span>
            </span>
          </div>
        </div>

        {/* divider with the platform mark */}
        <div className="relative flex items-center justify-center">
          <span aria-hidden className="absolute inset-x-0 top-1/2 h-px bg-(--g-border)" />
          <span className="relative inline-flex h-8 items-center gap-1.5 rounded-full border border-(--g-border) bg-(--g-surface-2) px-4 text-(length:--g-text-xs) tracking-wider text-(--g-fg)">
            {/* <GameAsset
              slot="game-logo"
              className="h-4"
              fallback={
                <>
                  <LogoMarkIcon className="size-4 text-(--g-violet)" />
                  GameZone
                </>
              }
            /> */}
            <Brand variant="brandModal" />
          </span>
        </div>

        {/* money line: three columns (equal while the values fit, otherwise a long
            value keeps its full width); on phones it stacks into label | value rows */}
        <div className="grid grid-cols-[repeat(3,minmax(min-content,1fr))] divide-x divide-(--g-border) rounded-(--g-radius-lg) bg-(--g-surface-2)/70 px-3 py-4 frame-max-sm:grid-cols-1 frame-max-sm:divide-x-0 frame-max-sm:divide-y frame-max-sm:py-1">
          <Stat label="Bet" icon={<CoinIcon />} value={`$${formatMoney(snapshot.bet)}`} />
          <Stat
            label="Multiplier"
            icon={<ChartIcon className="text-(--g-muted)" />}
            value={formatMultiplier(snapshot.outcome === 'loss' ? 0 : snapshot.multiplier)}
          />
          <Stat label="Payout" icon={<CoinIcon />} value={`$${formatMoney(snapshot.payout)}`} tone={payoutTone} />
        </div>

        {/* the round, then the replay under it */}
        <FairResultFrame
          snapshot={snapshot}
          caption={verification ? <span>Round result</span> : undefined}
        />
        {verification ? (
          <FairResultFrame
            snapshot={verification.snapshot}
            caption={
              <>
                <span>Verified from seeds{verification.description ? ` · ${verification.description}` : ''}</span>
                {verification.matches != null ? (
                  <GameTag variant="result" tone={verification.matches ? 'win' : 'loss'}>
                    {verification.matches ? 'Matches the round' : 'Does not match'}
                  </GameTag>
                ) : (
                  <GameTag variant="result" tone="neutral">
                    Different game
                  </GameTag>
                )}
              </>
            }
          />
        ) : null}

        {/* Seeds / Verify Tabs always direct */}
        <div className="flex flex-col gap-4">
          {!snapshot.seeds ? (
            <div className="flex flex-col items-center gap-3 rounded-(--g-radius-lg) border border-(--g-border) bg-(--g-surface) px-4 py-5 text-center">
              <GameParagraph variant="caption" className="text-(length:--g-text-sm) text-(--g-muted)">
                The server did not disclose a seed pair for this round, so it cannot be verified.
              </GameParagraph>
            </div>
          ) : (
            <>
              <GameTabs
                variant="underline"
                tabs={TABS}
                value={tab}
                onChange={setTab}
                className="grid grid-cols-2 gap-0 border-b border-(--g-border) [&>button]:h-10"
              />
              {tab === 'seeds' ? (
                <FairSeedsTab
                  seeds={effectiveSeeds ?? snapshot.seeds}
                  serverSeed={revealed ?? ''}
                  gameId={snapshot.gameId}
                  onServerSeedRevealed={handleServerSeedRevealed}
                />
              ) : (
                <FairVerifyTab snapshot={snapshot} serverSeed={revealed} onChange={onVerification} />
              )}
            </>
          )}
        </div>
      </div>
    </GameModal>
  );
}
