import { useEffect, useMemo, useState } from 'react';

import { getPlatform, isDemoSession } from '../../platform';
import { GameButton } from '../../ui/GameButton';
import { GameInput } from '../../ui/GameInput';
import { GameParagraph } from '../../ui/GameParagraph';
import { useActiveFairGameIds } from '../activeRounds';
import { hashServerSeed } from '../engine';
import {
  fetchRevealedServerSeed,
  rotateServerSeedPair,
} from '../remoteSeeds';
import { activeRoundsMessage, useFairSeedStore } from '../seedStore';
import type { FairSeedInfo } from '../types';
import { CopyIconButton } from './CopyIconButton';

interface FairSeedsTabProps {
  seeds: FairSeedInfo;
  /** The revealed server seed of the (rotated) pair. */
  serverSeed: string;
  /** The identifier of the game (e.g. dice, mines, wheel). */
  gameId?: string;
  /** Called when the seed pair has been rotated and the server seed is revealed. */
  onServerSeedRevealed?: (serverSeed: string) => void;
}

function ReadOnlyField({
  label,
  value,
  placeholder,
}: {
  label: string;
  value: string;
  placeholder?: string;
}) {
  return (
    <GameInput
      label={label}
      readOnly
      value={value}
      placeholder={placeholder}
      suffix={value ? <CopyIconButton value={value} /> : undefined}
      autoComplete="off"
      spellCheck={false}
      className="truncate font-mono"
    />
  );
}

/** Seed pair of a bet: shows seeds, verification status, and Rotate button when active. */
export function FairSeedsTab({
  seeds,
  serverSeed,
  gameId,
  onServerSeedRevealed,
}: FairSeedsTabProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Local state for displayed seeds so that rotating updates the fields immediately
  const [currentSeeds, setCurrentSeeds] = useState<FairSeedInfo>(seeds);
  const [currentServerSeed, setCurrentServerSeed] = useState<string>(serverSeed);

  useEffect(() => {
    setCurrentSeeds(seeds);
  }, [seeds]);

  useEffect(() => {
    setCurrentServerSeed(serverSeed);
  }, [serverSeed]);

  const running = useActiveFairGameIds();
  const rotateLocal = useFairSeedStore((s) => s.rotate);
  const activeHash = useFairSeedStore((s) => s.hashedServerSeed);

  const isDemo = isDemoSession();
  const isLocal = isDemo && currentSeeds.source === 'local';

  const hashOk = useMemo(
    () => (currentServerSeed && currentSeeds.serverSeedHash ? hashServerSeed(currentServerSeed).trim().toLowerCase() === currentSeeds.serverSeedHash.trim().toLowerCase() : null),
    [currentServerSeed, currentSeeds.serverSeedHash],
  );

  const unknownLocalPair = isLocal && activeHash !== currentSeeds.serverSeedHash && !currentServerSeed;
  const blocked = running.length > 0;
  const infoHref = getPlatform().ui.fairnessInfoHref ?? '/provably-fair';

  const onRotate = async () => {
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      if (isLocal) {
        const res = await rotateLocal();
        if (!res.ok) {
          setError(res.reason);
          return;
        }
        const revealedSeed = res.revealed?.serverSeed ?? '';
        if (revealedSeed) {
          onServerSeedRevealed?.(revealedSeed);
          setCurrentServerSeed(revealedSeed);
          setCurrentSeeds((prev) => ({
            ...prev,
            serverSeed: revealedSeed,
          }));
        }
        setSuccess('Seed pair rotated successfully. Previous server seed revealed.');
        return;
      }

      const rotated = await rotateServerSeedPair({ source: gameId });
      let seed = rotated.serverSeed;
      if (!seed) {
        seed = await fetchRevealedServerSeed(currentSeeds.serverSeedHash);
      }
      if (seed) {
        onServerSeedRevealed?.(seed);
        setCurrentServerSeed(seed);
        setCurrentSeeds((prev) => ({
          ...prev,
          serverSeed: seed,
        }));
        setSuccess('Seed pair rotated successfully. Previous server seed revealed.');
      } else {
        setError('Seed pair rotated. The server seed will appear shortly.');
      }
    } catch (err: any) {
      const message =
        err?.response?.data?.message ??
        err?.message ??
        'Seed rotation failed.';
      setError(`Could not rotate the seed pair: ${message}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {success ? (
        <GameParagraph variant="caption" tone="success" className="text-center font-medium">
          {success}
        </GameParagraph>
      ) : null}

      <ReadOnlyField label="Client Seed" value={currentSeeds.clientSeed} />
      <ReadOnlyField
        label="Server Seed"
        value={currentServerSeed}
        placeholder={currentServerSeed ? undefined : 'Unrevealed (Rotate pair to reveal)'}
      />
      <ReadOnlyField label="Server Seed (hashed)" value={currentSeeds.serverSeedHash} />
      <div className="grid grid-cols-2 gap-4">
        <ReadOnlyField label="Nonce" value={String(currentSeeds.nonce)} />

      </div>

      {currentServerSeed ? (
        <div className="flex flex-col gap-3 rounded-(--g-radius) border border-(--g-border) bg-(--g-surface-2)/60 p-3">
          <GameParagraph variant="caption" tone={hashOk ? 'success' : 'danger'} className="font-medium">
            {hashOk
              ? '✓ The revealed server seed hashes to the value committed before this bet was placed.'
              : '⚠ Warning: the revealed server seed does not hash to the committed value.'}
          </GameParagraph>
        </div>
      ) : (
        <div className="flex flex-col gap-3 rounded-(--g-radius) border border-(--g-border) bg-(--g-surface-2)/40 p-3.5">
          <GameParagraph variant="caption" className="text-(length:--g-text-xs) text-(--g-muted)">
            {unknownLocalPair
              ? 'This seed pair is not stored on this device, so its server seed cannot be revealed here.'
              : 'The server seed for this active pair is securely hashed. Rotate your seed pair to reveal the raw server seed and verify this round.'}
          </GameParagraph>

          {!unknownLocalPair ? (
            <GameButton
              variant="action"
              size="md"
              disabled={busy || blocked}
              onClick={() => void onRotate()}
              className="w-full font-bold"
            >
              {busy ? 'Rotating Seed Pair…' : 'Rotate Seed Pair'}
            </GameButton>
          ) : null}

          {blocked || error ? (
            <GameParagraph variant="caption" tone="danger" className="text-center font-medium">
              {error ?? activeRoundsMessage(running)}
            </GameParagraph>
          ) : null}
        </div>
      )}

      <a
        href={infoHref}
        className="self-center pt-1 text-(length:--g-text-xs) font-medium text-(--g-muted) underline underline-offset-4 transition-colors hover:text-(--g-violet)"
      >
        Learn more about provable fairness
      </a>
    </div>
  );
}

