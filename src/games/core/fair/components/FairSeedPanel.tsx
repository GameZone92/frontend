import { useState } from 'react';

import { getPlatform } from '../../platform';
import { cn } from '../../lib/cn';
import { GameButton } from '../../ui/GameButton';
import { GameInput } from '../../ui/GameInput';
import { GameParagraph } from '../../ui/GameParagraph';
import { ChevronDownIcon } from '../../ui/icons';
import { useActiveFairGameIds } from '../activeRounds';
import { fetchRevealedServerSeed, rotateServerSeedPair } from '../remoteSeeds';
import { activeRoundsMessage, useFairSeedStore } from '../seedStore';
import type { FairSeedInfo } from '../types';
import { CopyIconButton } from './CopyIconButton';

export interface FairSeedPanelProps {
  /** Seeds of the bet (its pair is still active, so the server seed is hidden). */
  seeds: FairSeedInfo;
  /** Optional game identifier to track which game the seed rotation was triggered from. */
  gameId?: string;
  /** Called with the revealed server seed of a server pair after it was rotated. */
  onServerSeedRevealed: (serverSeed: string) => void;
}

function CopyField({ label, value }: { label: string; value: string }) {
  return (
    <GameInput
      label={label}
      readOnly
      value={value}
      suffix={<CopyIconButton value={value} />}
      className="truncate font-medium text-(--g-muted)"
      wrapperClassName="[&_label]:font-bold [&_label]:text-(--g-fg)"
    />
  );
}

/**
 * "Provably Fair" panel of a bet whose seed pair is still active: the client
 * seed, nonce and hashed server seed the bet committed to, and the Rotate
 * button that retires the pair so its server seed can be revealed and the bet
 * verified.
 */
export function FairSeedPanel({ seeds, gameId, onServerSeedRevealed }: FairSeedPanelProps) {
  const [open, setOpen] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const running = useActiveFairGameIds();
  const activeHash = useFairSeedStore((s) => s.hashedServerSeed);
  const rotate = useFairSeedStore((s) => s.rotate);

  const isLocal = seeds.source === 'local';
  // A local pair that is neither active nor rotated on this device cannot be revealed here.
  const unknownLocalPair = isLocal && activeHash !== seeds.serverSeedHash;
  const blocked = running.length > 0;
  const infoHref = getPlatform().ui.fairnessInfoHref ?? '/provably-fair';

  const onRotate = async () => {
    setBusy(true);
    setError(null);
    try {
      if (isLocal) {
        const res = await rotate();
        if (!res.ok) setError(res.reason);
        return;
      }
      const rotated = await rotateServerSeedPair({ source: gameId });
      let seed = rotated.serverSeed;
      if (!seed) {
        seed = await fetchRevealedServerSeed(seeds.serverSeedHash);
      }
      if (seed) onServerSeedRevealed(seed);
      else setError('The server has not revealed this server seed yet. Try again in a moment.');
    } catch (err) {
      const message =
        (err as { response?: { data?: { message?: string } } }).response?.data?.message ??
        (err as Error).message ??
        'Seed rotation failed.';
      setError(`Could not rotate the seed pair: ${message}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col rounded-(--g-radius-lg) border border-(--g-border) bg-(--g-surface)">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex items-center justify-between gap-3 px-4 py-3.5 text-left"
      >
        <span className="font-(family-name:--g-font-heading) text-(length:--g-text-lg) [line-height:var(--tw-leading,var(--g-lh-lg))] font-bold text-(--g-violet)">
          Provably Fair
        </span>
        <ChevronDownIcon
          className={cn('size-4 text-(--g-violet) transition-transform duration-200', open && 'rotate-180')}
        />
      </button>

      {open ? (
        <div className="flex flex-col gap-4 px-4 pb-4">
          <div className="grid grid-cols-1 gap-4 frame-sm:grid-cols-2">
            <CopyField label="Client Seed" value={seeds.clientSeed} />
            <CopyField label="Nonce" value={String(seeds.nonce)} />
          </div>
          <CopyField label="Server Seed (Hashed)" value={seeds.serverSeedHash} />

          <GameParagraph variant="caption" className="pt-2 text-center text-(length:--g-text-sm)">
            {unknownLocalPair
              ? 'This seed pair is not stored on this device, so its server seed cannot be revealed here.'
              : 'To verify this bet, you first need to rotate your seed pair.'}
          </GameParagraph>

          {!unknownLocalPair ? (
            <GameButton
              variant="outline"
              size="lg"
              disabled={busy || blocked}
              onClick={() => void onRotate()}
              className="w-full border-(--g-fg)/80 text-(--g-fg)"
            >
              {busy ? 'Rotating…' : 'Rotate'}
            </GameButton>
          ) : null}

          {blocked || error ? (
            <GameParagraph variant="caption" tone="danger" className="text-center">
              {error ?? activeRoundsMessage(running)}
            </GameParagraph>
          ) : null}

          <a
            href={infoHref}
            className="self-center text-(length:--g-text-sm) font-bold text-(--g-fg) underline underline-offset-4 hover:text-(--g-violet)"
          >
            More information about provable fairness
          </a>
        </div>
      ) : null}
    </div>
  );
}
