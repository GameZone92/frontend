import { Suspense } from 'react';
import { CheckCircle2, FlaskConical } from 'lucide-react';
import { Heading, Paragraph } from '@shared/components/ui';
import { gameMap } from '@games/installedGames';
import { getFairGame, FairResultFrame } from '@/games/core/fair';
import type { FairResult, SeedInput } from '../lib/fairness';

interface GameResultProps {
  /** `null` while the seeds are incomplete or the result is being computed. */
  result: FairResult | null;
  seeds?: SeedInput;
  roundDetails?: any;
  isLoading?: boolean;
}

/** Visual outcome of a verified round, dynamically delegated to installed game modules. */
export function GameResult({ result, seeds, roundDetails, isLoading }: GameResultProps) {
  if (isLoading) {
    return (
      <div className="flex min-h-[260px] flex-col items-center justify-center gap-2 text-center">
        <div className="size-6 animate-spin rounded-full border-2 border-primary border-t-transparent mb-1" />
        <Heading as="h3" variant="item">
          Checking round...
        </Heading>
        <Paragraph variant="small" className="max-w-xs text-white/50">
          Looking up recorded game round in the database...
        </Paragraph>
      </div>
    );
  }

  if (!result && !roundDetails) {
    return (
      <div className="flex min-h-[260px] flex-col items-center justify-center gap-2 text-center">
        <Heading as="h3" variant="item">
          No result yet
        </Heading>
        <Paragraph variant="small" className="max-w-xs text-white/50">
          Enter a client seed, a server seed and a nonce to reconstruct the outcome.
        </Paragraph>
      </div>
    );
  }

  const effectiveResult = result || (roundDetails?.game ? { game: roundDetails.game } as any : null);
  if (!effectiveResult) {
    return (
      <div className="flex min-h-[260px] flex-col items-center justify-center gap-2 text-center">
        <Heading as="h3" variant="item">
          No result yet
        </Heading>
        <Paragraph variant="small" className="max-w-xs text-white/50">
          Enter a client seed, a server seed and a nonce to reconstruct the outcome.
        </Paragraph>
      </div>
    );
  }

  const gameDef = gameMap.get(effectiveResult.game);
  const fairGame = getFairGame(effectiveResult.game);
  const gameTitle = gameDef?.name ?? fairGame?.name ?? String(effectiveResult.game).toUpperCase();

  // Standardize bet, multiplier, payout numbers
  const bet = Number(roundDetails?.betAmount ?? roundDetails?.bet ?? roundDetails?.wager ?? 0);
  const fallbackMultiplier = (effectiveResult as any).firstHazardIndex != null
    ? ((effectiveResult as any).firstHazardIndex === 0 ? 0 : (effectiveResult as any).lanes?.[(effectiveResult as any).firstHazardIndex - 1]?.multiplier ?? 1)
    : ((effectiveResult as any).lanes?.[(effectiveResult as any).lanes?.length - 1]?.multiplier ?? 1);

  const multiplier = Number(roundDetails?.multiplier ?? (effectiveResult.game === 'chicken' ? fallbackMultiplier : 0));
  const payout = Number(roundDetails?.payout ?? 0);
  const isWon = roundDetails?.isWon ?? (roundDetails?.status === 'CASHED_OUT' || payout > 0 || multiplier > 1);

  const isRecordedRound = !!roundDetails?.id || !!roundDetails?.status;
  const betId = roundDetails?.id || (seeds ? `Nonce #${seeds.nonce}` : '');
  const placedBy = (roundDetails?.placedBy && roundDetails.placedBy.toLowerCase() !== 'guest') 
    ? roundDetails.placedBy 
    : null;

  const placedAtFormatted = roundDetails?.timestamp
    ? new Date(roundDetails.timestamp).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }) +
      ` (${new Date(roundDetails.timestamp).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      })})`
    : null;

  // Header & Money Bar
  const HeaderAndMoneyBar = (
    <div className="flex w-full max-w-[540px] flex-col items-center gap-4 mb-4">
      {/* Title & Bet ID */}
      <div className="flex flex-col items-center gap-1.5 text-center">
        <div className="flex items-center gap-2 text-(--foreground)">
          <span className="text-xl font-bold tracking-tight">{gameTitle}:</span>
          {betId ? <span className="font-semibold text-(--muted-foreground) text-xl font-mono">{betId}</span> : null}
        </div>

        {isRecordedRound ? (
          (placedBy || placedAtFormatted) && (
            <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs text-(--muted-foreground)">
              {placedBy ? (
                <>
                  <span className="font-medium text-(--muted-foreground)/80">Placed by:</span>
                  <span className="inline-flex items-center gap-1 rounded bg-(--secondary) px-2 py-0.5 text-xs font-semibold text-(--foreground)">
                    <span className="text-(--muted-foreground)">✦</span> {placedBy}
                  </span>
                </>
              ) : null}
              {placedAtFormatted && <span className="text-(--muted-foreground)">{placedBy ? `on ${placedAtFormatted}` : placedAtFormatted}</span>}
            </div>
          )
        ) : (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-2xs font-semibold text-sky-400">
            <FlaskConical className="size-3" />
            Deterministic Simulation (Seed Reconstructed)
          </div>
        )}
      </div>

      {/* Divider with GameZone pill */}
      <div className="relative flex w-full items-center justify-center">
        <span aria-hidden className="absolute inset-x-0 top-1/2 h-px bg-(--border)" />
        <span className="relative inline-flex h-7 items-center rounded-full border border-(--border) bg-(--secondary) px-3.5 text-xs font-semibold tracking-wider text-(--foreground) shadow-sm">
          GameZone
        </span>
      </div>

      {/* 3-Column Money Card: Bet, Multiplier, Payout */}
      <div className="grid w-full grid-cols-3 divide-x divide-(--border) rounded-xl border border-(--border) bg-(--card) px-4 py-3 shadow-md">
        <div className="flex flex-col gap-1 pr-3">
          <span className="text-xs font-semibold text-(--muted-foreground)">
            {isRecordedRound ? 'Bet' : 'Mode'}
          </span>
          <div className="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-(--foreground)">
            <span className="flex size-4 items-center justify-center rounded-full bg-amber-500/20 text-[10px] font-black text-amber-400">
              $
            </span>
            ${bet > 0 ? bet.toFixed(2) : '0.00'}
          </div>
        </div>

        <div className="flex flex-col gap-1 px-3">
          <span className="text-xs font-semibold text-(--muted-foreground)">Multiplier</span>
          <div className="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-(--foreground)/90">
            <span className="text-xs text-(--muted-foreground) font-normal">📈</span>
            {multiplier.toFixed(2)}x
          </div>
        </div>

        <div className="flex flex-col gap-1 pl-3">
          <span className="text-xs font-semibold text-(--muted-foreground)">Payout</span>
          <div className={`inline-flex items-center gap-1.5 font-mono text-sm font-bold ${isWon ? 'text-emerald-400' : 'text-(--muted-foreground)'}`}>
            <span className={`flex size-4 items-center justify-center rounded-full text-[10px] font-black ${isWon ? 'bg-emerald-500/20 text-emerald-400' : 'bg-(--secondary) text-(--muted-foreground)'}`}>
              $
            </span>
            ${payout > 0 ? payout.toFixed(2) : '0.00'}
          </div>
        </div>
      </div>
    </div>
  );

  // Check if the installed game provides a custom visual fair result verifier
  if (gameDef?.FairResultView) {
    const Component = gameDef.FairResultView;
    return (
      <div className="@container/game flex min-h-[260px] flex-col items-center justify-center gap-3 py-4">
        {HeaderAndMoneyBar}
        <Suspense
          fallback={
            <div className="flex min-h-[200px] items-center justify-center">
              <div className="size-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          }
        >
          <Component result={effectiveResult} roundDetails={roundDetails} seeds={seeds} />
        </Suspense>
      </div>
    );
  }

  // Check if the game has a registered fair Frame (e.g. BingoFairFrame, MinesFairFrame, BarsFairFrame, etc.)
  if (fairGame?.Frame) {
    const snapshot = {
      id: String(roundDetails?.id || 'verified-round'),
      betId: String(roundDetails?.id || 'verified-round'),
      gameId: effectiveResult.game,
      gameName: gameTitle,
      placedAt: roundDetails?.timestamp || Date.now(),
      bet,
      multiplier,
      payout,
      outcome: (isWon ? 'win' : 'loss') as 'win' | 'loss',
      result: (roundDetails?.drawnNumbers || roundDetails?.cards)
        ? {
            drawnNumbers: roundDetails.drawnNumbers || [],
            cardCount: roundDetails.cardCount || roundDetails.cards?.length || 1,
            totalLinesCount: roundDetails.totalLinesCount || 0,
            cards: roundDetails.cards || [],
          }
        : effectiveResult.game === 'darts' || effectiveResult.game === 'bullet' || effectiveResult.game === 'color-dice'
          ? { ...roundDetails, ...effectiveResult }
        : effectiveResult.game === 'pump'
          ? {
              difficulty: roundDetails?.difficulty ?? (effectiveResult as any).difficulty ?? 'hard',
              pumpsCompleted:
                roundDetails?.pumpsCompleted ??
                roundDetails?.currentStep ??
                ((effectiveResult as any).burstStep ? Math.max(0, (effectiveResult as any).burstStep - 1) : (effectiveResult as any).maxSteps ?? 0),
              burstStep: roundDetails?.burstStep ?? (effectiveResult as any).burstStep ?? null,
              finalMultiplier: multiplier,
              cashedOut: isWon,
              stepFloats: (effectiveResult as any).stepFloats ?? [],
            }
        : effectiveResult.game === 'moles'
          ? {
              moleCount: roundDetails?.moleCount ?? (effectiveResult as any).moleCount ?? 4,
              streak: roundDetails?.streak ?? roundDetails?.currentStep ?? (roundDetails?.steps ? roundDetails.steps.length : 0),
              pickedHole: roundDetails?.pickedHole ?? 0,
              moleHoles: (effectiveResult as any).moleHoles ?? (roundDetails?.steps?.[0]?.moleHoles) ?? [],
              steps: roundDetails?.steps ?? [],
              waves: (effectiveResult as any).waves ?? [],
            }
        : effectiveResult.game === 'bars'
          ? {
              difficulty: roundDetails?.difficulty ?? (effectiveResult as any).difficulty ?? 'medium',
              selectedIndices: roundDetails?.selectedIndices ?? (effectiveResult as any).selectedIndices ?? [],
              allMultipliers: roundDetails?.allMultipliers ?? (effectiveResult as any).allMultipliers ?? [],
              revealedMultipliers: roundDetails?.revealedMultipliers ?? (effectiveResult as any).revealedMultipliers ?? [],
              totalMultiplier: multiplier,
              houseEdge: Number(roundDetails?.houseEdge ?? (effectiveResult as any).houseEdge ?? 0.02),
            }
        : effectiveResult.game === 'twist'
          ? {
              ...roundDetails,
              ...effectiveResult,
              finalLevels: (effectiveResult as any).finalLevels ?? roundDetails?.levels ?? { emerald: 0, amber: 0, amethyst: 0 },
              totalMultiplier: (effectiveResult as any).totalMultiplier ?? multiplier,
              spins: (effectiveResult as any).spins ?? [],
              totalSpins: (effectiveResult as any).totalSpins ?? (roundDetails?.spinsCount || 1),
              symbol: (effectiveResult as any).symbol ?? roundDetails?.symbol ?? 'neutral',
              status: roundDetails?.status ?? 'settled',
              hitMultiplier: (effectiveResult as any).hitMultiplier ?? roundDetails?.hitMultiplier ?? multiplier,
              cashoutMultiplier: (effectiveResult as any).cashoutMultiplier ?? roundDetails?.cashoutMultiplier ?? multiplier,
              payout: payout,
            }
        : effectiveResult.game === 'diamonds'
          ? {
              ...roundDetails,
              ...effectiveResult,
              diamonds: (effectiveResult as any).diamonds ?? roundDetails?.diamonds ?? [],
              combination: (effectiveResult as any).combination ?? roundDetails?.combination ?? 'no_match',
              combinationName: (effectiveResult as any).combinationName ?? roundDetails?.combinationName ?? 'No Match',
              multiplier: (effectiveResult as any).multiplier ?? multiplier,
            }
          : roundDetails,
      complete: true,
      seeds: seeds
        ? {
            clientSeed: seeds.clientSeed,
            serverSeed: seeds.serverSeed,
            serverSeedHash: '',
            nonce: seeds.nonce,
            source: 'local' as const,
          }
        : null,
    };

    return (
      <div className="flex w-full flex-col items-center justify-center py-2">
        {HeaderAndMoneyBar}
        <div className="w-full max-w-[540px]">
          <FairResultFrame snapshot={snapshot as any} />
        </div>
      </div>
    );
  }

  // Crash fallback
  if (effectiveResult.game === 'crash') {
    return (
      <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 py-4">
        {HeaderAndMoneyBar}
        <div className="flex flex-col items-center gap-2">
          <span className="text-xs text-white/50">Crash Point:</span>
          <span className="font-mono text-4xl font-black text-cyan-400">
            {effectiveResult.crashPoint.toFixed(2)}x
          </span>
        </div>
      </div>
    );
  }

  // Default clean verified outcome card if game has no specific verifier component
  return (
    <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 py-4">
      {HeaderAndMoneyBar}
      <div className="relative flex w-full max-w-[540px] flex-col items-center gap-3 overflow-hidden rounded-xl border border-white/10 bg-[#16171b]/90 p-6 shadow-xl">
        <div className="flex size-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
          <CheckCircle2 className="size-6" />
        </div>
        <div className="text-center">
          <Heading as="h4" variant="item" className="text-white">
            Outcome Verified
          </Heading>
          <Paragraph variant="small" className="text-white/60">
            Game mathematical result was successfully evaluated.
          </Paragraph>
        </div>
      </div>
    </div>
  );
}
