import { useEffect, useState } from 'react';

import { GameInput } from '../../ui/GameInput';
import { GameParagraph } from '../../ui/GameParagraph';
import { GameSelect } from '../../ui/GameSelect';
import { createFairRandom, hashServerSeed } from '../engine';
import { getFairGame, useFairGames } from '../registry';
import type { FairRoundSnapshot } from '../types';

export interface FairVerification {
  /** Replayed snapshot for the selected game. */
  snapshot: FairRoundSnapshot;
  /**
   * Whether it reproduces the original: same outcome and, when the bet carries
   * a commitment, a server seed that hashes to it. Null for another game.
   */
  matches: boolean | null;
  /** Inputs used, for display. */
  description: string | null;
}

interface FairVerifyTabProps {
  snapshot: FairRoundSnapshot;
  serverSeed?: string | null;
  onChange: (verification: FairVerification | null) => void;
}

/**
 * The verifier form: game, client seed, server seed (the revealed one, not the
 * hash) and nonce. Recomputes the round from the seeds on every change and
 * hands the result to the modal, which draws it under the original.
 */
export function FairVerifyTab({ snapshot, serverSeed: revealedServerSeed, onChange }: FairVerifyTabProps) {
  const games = useFairGames();
  const [gameId, setGameId] = useState(snapshot.gameId);
  const [clientSeed, setClientSeed] = useState(snapshot.seeds?.clientSeed ?? '');
  const [serverSeed, setServerSeed] = useState(revealedServerSeed ?? snapshot.seeds?.serverSeed ?? '');
  const [nonce, setNonce] = useState(String(snapshot.seeds?.nonce ?? 0));
  const [mineCount, setMineCount] = useState<number>((snapshot.result as any)?.mineCount ?? 5);
  const [moleCount, setMoleCount] = useState<number>((snapshot.result as any)?.moleCount ?? 4);
  const [spinsCount, setSpinsCount] = useState<number>(
    (snapshot.result as any)?.totalSpins ?? (snapshot.result as any)?.spinsCount ?? 1
  );

  useEffect(() => {
    if (revealedServerSeed && (!serverSeed || serverSeed === snapshot.seeds?.serverSeed)) {
      setServerSeed(revealedServerSeed);
    }
  }, [revealedServerSeed, serverSeed, snapshot.seeds?.serverSeed]);

  useEffect(() => {
    const snapRes: any = snapshot.result;
    if (snapshot.gameId === 'twist') {
      const targetLevels = snapRes?.finalLevels || snapRes?.levels;
      if (targetLevels) {
        const targetFp = `${targetLevels.emerald ?? 0}:${targetLevels.amber ?? 0}:${targetLevels.amethyst ?? 0}`;
        if (Array.isArray(snapRes.steps) && snapRes.steps.length > 0) {
          const foundIdx = snapRes.steps.findIndex((s: any) => {
            const sFp = `${s.levels?.emerald ?? 0}:${s.levels?.amber ?? 0}:${s.levels?.amethyst ?? 0}`;
            return sFp === targetFp;
          });
          if (foundIdx !== -1) {
            setSpinsCount(foundIdx + 1);
            return;
          }
        }
      }
    }
    const snapSpins = Number((snapshot.result as any)?.totalSpins ?? (snapshot.result as any)?.spinsCount);
    if (Number.isFinite(snapSpins) && snapSpins > 0) {
      setSpinsCount(snapSpins);
    }
  }, [snapshot.id, (snapshot.result as any)?.totalSpins, (snapshot.result as any)?.spinsCount, (snapshot.result as any)?.finalLevels]);

  const committed = snapshot.seeds?.serverSeedHash ?? null;
  const entered = serverSeed.trim();
  const hashOk = committed && entered ? hashServerSeed(entered).trim().toLowerCase() === committed.trim().toLowerCase() : null;

  useEffect(() => {
    const game = getFairGame(gameId);
    const client = clientSeed.trim();
    if (!game || !client || !entered) {
      onChange(null);
      return;
    }
    const n = Number.parseInt(nonce, 10);
    const sameGame = game.id === snapshot.gameId;
    try {
      const random = createFairRandom({ serverSeed: entered, clientSeed: client, nonce: Number.isFinite(n) ? n : 0 });
      const baseResult = sameGame
        ? {
          ...snapshot,
          ...(snapshot.result as Record<string, unknown>),
          serverSeed: entered,
          clientSeed: client,
          nonce: Number.isFinite(n) ? n : 0,
          ...(gameId === 'mines' ? { mineCount } : {}),
          ...(gameId === 'moles' ? { moleCount } : {}),
          ...(gameId === 'twist' ? { spinsCount, totalSpins: spinsCount } : {}),
        }
        : ({
          serverSeed: entered,
          clientSeed: client,
          nonce: Number.isFinite(n) ? n : 0,
          ...(gameId === 'mines' ? { mineCount } : {}),
          ...(gameId === 'moles' ? { moleCount } : {}),
          ...(gameId === 'twist' ? { spinsCount, totalSpins: spinsCount } : {}),
        } as any);
      const result = game.verify(random, baseResult);
      let sameOutcome = game.fingerprint(result) === game.fingerprint(snapshot.result);
      if (!sameOutcome && gameId === 'twist') {
        const snapRes: any = snapshot.result;
        const targetLevels = snapRes?.finalLevels || snapRes?.levels;
        const targetFp = targetLevels
          ? `${targetLevels.emerald ?? 0}:${targetLevels.amber ?? 0}:${targetLevels.amethyst ?? 0}`
          : null;
        const resultFp = game.fingerprint(result);

        if (targetFp && resultFp === targetFp) {
          sameOutcome = true;
        } else if (Array.isArray(snapRes?.steps) && snapRes.steps.length > 0) {
          const stepRecord = snapRes.steps[spinsCount - 1];
          if (stepRecord?.levels) {
            const stepFp = `${stepRecord.levels.emerald ?? 0}:${stepRecord.levels.amber ?? 0}:${stepRecord.levels.amethyst ?? 0}`;
            if (resultFp === stepFp) {
              sameOutcome = true;
            }
          }
        }
      }
      const replayOutcome = sameGame
        ? (sameOutcome ? snapshot.outcome : (snapshot.outcome === 'win' ? 'loss' : 'win'))
        : snapshot.outcome;
      const replayMultiplier = replayOutcome === 'win' ? (snapshot.multiplier || 1) : 0;
      const replayPayout = replayOutcome === 'win' ? (snapshot.bet * replayMultiplier) : 0;
      const replay: FairRoundSnapshot = {
        ...snapshot,
        gameId: game.id,
        gameName: game.name,
        result,
        complete: true,
        outcome: replayOutcome,
        multiplier: replayMultiplier,
        payout: replayPayout,
      };
      onChange({
        snapshot: replay,
        matches: sameGame ? sameOutcome && hashOk !== false : null,
        description: game.describe?.(result) ?? null,
      });
    } catch {
      onChange(null);
    }
    // `onChange` is stable in the modal; the snapshot only changes with the modal.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameId, clientSeed, entered, nonce, snapshot, hashOk, mineCount, moleCount, spinsCount]);

  const options = games.map((g) => ({ value: g.id, label: g.name }));

  return (
    <form className="flex flex-col gap-4" onSubmit={(e) => e.preventDefault()}>
      <GameSelect label="Game" options={options} value={gameId} onChange={setGameId} />
      <GameInput
        label="Client Seed"
        placeholder="Enter Client Seed"
        value={clientSeed}
        onChange={(e) => setClientSeed(e.target.value)}
        autoComplete="off"
        spellCheck={false}
      />
      <GameInput
        label="Server Seed"
        placeholder="Enter Server Seed"
        value={serverSeed}
        onChange={(e) => setServerSeed(e.target.value)}
        autoComplete="off"
        spellCheck={false}
      />
      <GameInput
        label="Nonce"
        placeholder="0"
        inputMode="numeric"
        value={nonce}
        onChange={(e) => setNonce(e.target.value.replace(/\D/g, ''))}
        autoComplete="off"
      />
      {gameId === 'mines' ? (
        <GameSelect
          label="Mines"
          options={Array.from({ length: 24 }, (_, i) => ({ value: String(i + 1), label: `${i + 1} mines` }))}
          value={String(mineCount)}
          onChange={(v) => setMineCount(Number(v))}
        />
      ) : null}
      {gameId === 'moles' ? (
        <GameSelect
          label="Moles"
          options={Array.from({ length: 6 }, (_, i) => ({ value: String(i + 1), label: `${i + 1} mole${i === 0 ? '' : 's'}` }))}
          value={String(moleCount)}
          onChange={(v) => setMoleCount(Number(v))}
        />
      ) : null}
      {gameId === 'twist' ? (
        <GameInput
          label="Spins / Step Count"
          placeholder="1"
          inputMode="numeric"
          value={String(spinsCount)}
          onChange={(e) => {
            const val = Number.parseInt(e.target.value.replace(/\D/g, ''), 10);
            setSpinsCount(Number.isFinite(val) && val > 0 ? val : 1);
          }}
          autoComplete="off"
        />
      ) : null}
      {hashOk === true ? (
        <GameParagraph variant="caption" tone="success">
          This server seed hashes to the value committed before the bet.
        </GameParagraph>
      ) : hashOk === false ? (
        <GameParagraph variant="caption" tone="danger">
          This server seed does not hash to the value committed before the bet. Paste the revealed
          server seed, not its hash.
        </GameParagraph>
      ) : null}
      {entered && clientSeed.trim() ? (
        <a
          href={(() => {
            const res = (snapshot.result as any) || {};
            const rev =
              Array.isArray(res.revealed) && res.revealed.length > 0
                ? `&revealed=${encodeURIComponent(res.revealed.join(','))}`
                : '';
            const det =
              res.detonatedAt != null
                ? `&detonatedAt=${encodeURIComponent(res.detonatedAt)}`
                : '';
            const mult =
              snapshot.multiplier != null
                ? `&multiplier=${encodeURIComponent(snapshot.multiplier)}`
                : '';
            const targetParam =
              res.target != null
                ? `&target=${encodeURIComponent(res.target)}`
                : '';
            const modeParam =
              res.mode != null ? `&mode=${encodeURIComponent(res.mode)}` : '';
            const segsParam =
              res.segments != null
                ? `&segments=${encodeURIComponent(res.segments)}`
                : '';
            const riskParam =
              res.risk != null ? `&risk=${encodeURIComponent(res.risk)}` : '';
            const diffParam =
              res.difficulty != null ? `&difficulty=${encodeURIComponent(res.difficulty)}` : '';
            const plinkoRowsParam =
              res.rows != null ? `&plinkoRows=${encodeURIComponent(res.rows)}` : '';
            const molesParam =
              gameId === 'moles' || res.moleCount != null
                ? `&moleCount=${encodeURIComponent(gameId === 'moles' ? moleCount : res.moleCount)}`
                : '';
            const hashParam =
              snapshot.seeds?.serverSeedHash
                ? `&serverSeedHash=${encodeURIComponent(snapshot.seeds.serverSeedHash)}`
                : '';
            const twistParam = gameId === 'twist' ? `&spinsCount=${encodeURIComponent(spinsCount)}` : '';
            return `/provably-fair/verify?game=${encodeURIComponent(gameId)}&clientSeed=${encodeURIComponent(clientSeed.trim())}&serverSeed=${encodeURIComponent(entered)}&nonce=${encodeURIComponent(nonce)}${gameId === 'mines' ? `&mines=${mineCount}` : ''}${molesParam}${rev}${det}${mult}${targetParam}${modeParam}${segsParam}${riskParam}${diffParam}${plinkoRowsParam}${hashParam}${twistParam}`;
          })()}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 flex items-center justify-center gap-1.5 rounded-(--g-radius) border border-(--g-border) bg-(--g-surface-2) py-2 text-(length:--g-text-xs) font-semibold text-(--g-fg)/85 hover:bg-(--g-surface-3) hover:text-(--g-fg) transition-colors"
        >
          Open in Provably Fair Calculator ↗
        </a>
      ) : null}
    </form>
  );
}
