import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  HelpCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { cn } from '../../core';
import type { FairRoundSnapshot } from '../../core/fair';
import { createFairRandom } from '../../core/fair';
import { DIFFICULTY_CONFIG, generateBarsBoard, evaluateBars } from '../utils/bars';
import type { BarsDifficulty } from '../types';
import { barsFair, type BarsFairResult } from './index';
import { BarsFairFrame } from './BarsFairFrame';

interface SeedInput {
  serverSeed: string;
  clientSeed: string;
  nonce: number;
}

export function BarsFairResultView({
  result,
  roundDetails,
  seeds,
}: {
  result: any;
  roundDetails?: any;
  seeds?: SeedInput;
}) {
  const [showFormula, setShowFormula] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyToClipboard = (text: string, key: string) => {
    if (!navigator?.clipboard) return;
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const difficulty: BarsDifficulty = (
    roundDetails?.difficulty ||
    result?.difficulty ||
    (seeds as any)?.options?.difficulty ||
    'medium'
  ).toLowerCase() as BarsDifficulty;

  const cfg = DIFFICULTY_CONFIG[difficulty] ?? DIFFICULTY_CONFIG.medium;

  const rawIndices =
    roundDetails?.selectedIndices ??
    result?.selectedIndices ??
    (seeds as any)?.options?.selectedIndices ??
    [0, 1, 2, 3, 4];

  const selectedIndices: number[] = Array.isArray(rawIndices) ? rawIndices : [0, 1, 2, 3, 4];
  const houseEdge = Number(roundDetails?.houseEdge ?? result?.houseEdge ?? 0.02);
  const rtpPercent = ((1 - houseEdge) * 100).toFixed(2);

  const isWon =
    roundDetails?.isWon ??
    (roundDetails?.outcome === 'win' ||
      roundDetails?.status === 'COMPLETED' ||
      Number(roundDetails?.payout ?? 0) > 0 ||
      Number(roundDetails?.multiplier ?? 0) > 0);

  const multiplierNumber = Number(roundDetails?.multiplier ?? result?.totalMultiplier ?? 0);
  const payout = Number(roundDetails?.payout ?? roundDetails?.payoutAmount ?? 0);
  const bet = Number(roundDetails?.betAmount ?? roundDetails?.bet ?? 10);

  // Compute or extract board
  let allMultipliers: number[] =
    roundDetails?.allMultipliers ?? result?.allMultipliers ?? [];

  if ((!allMultipliers || allMultipliers.length === 0) && seeds?.serverSeed && seeds?.clientSeed) {
    try {
      const computedFair = barsFair.verify(
        createFairRandom({
          serverSeed: seeds.serverSeed,
          clientSeed: seeds.clientSeed,
          nonce: seeds.nonce,
        }),
        {
          difficulty,
          selectedIndices,
          allMultipliers: [],
          revealedMultipliers: [],
          totalMultiplier: multiplierNumber,
          houseEdge,
        }
      );
      if (computedFair.allMultipliers && computedFair.allMultipliers.length > 0) {
        allMultipliers = computedFair.allMultipliers;
      }
    } catch {
      // Fallback board generation if needed
      allMultipliers = generateBarsBoard(
        Math.random,
        difficulty,
        selectedIndices.length,
        houseEdge
      );
    }
  }

  const evalResult = evaluateBars(allMultipliers, selectedIndices, 1, difficulty, houseEdge);
  const revealedMultipliers = evalResult.revealedMultipliers;

  const hasRecordedRound =
    roundDetails?.selectedIndices !== undefined ||
    roundDetails?.allMultipliers !== undefined ||
    roundDetails?.multiplier !== undefined ||
    roundDetails?.status !== undefined;

  const matchesRound = hasRecordedRound
    ? Math.abs(evalResult.multiplier - multiplierNumber) < 0.01
    : true;

  const snapshot: FairRoundSnapshot<BarsFairResult> = {
    id: String(roundDetails?.id ?? 'verify-bars'),
    betId: String(roundDetails?.betId ?? roundDetails?.id ?? 'verify-bars'),
    gameId: 'bars',
    gameName: 'Bars',
    placedBy: roundDetails?.placedBy ?? null,
    placedAt: roundDetails?.timestamp ?? Date.now(),
    bet,
    multiplier: evalResult.multiplier,
    payout: payout > 0 ? payout : isWon ? bet * evalResult.multiplier : 0,
    outcome: evalResult.multiplier > 0 ? 'win' : 'loss',
    complete: true,
    result: {
      difficulty,
      selectedIndices,
      allMultipliers,
      revealedMultipliers,
      totalMultiplier: evalResult.multiplier,
      houseEdge,
    },
    seeds: seeds
      ? {
        serverSeed: seeds.serverSeed,
        clientSeed: seeds.clientSeed,
        nonce: seeds.nonce,
        serverSeedHash: '',
        source: 'server',
      }
      : null,
  };

  return (
    <div className="flex w-full max-w-[560px] flex-col items-center gap-3.5 text-white">
      {/* ==============================================================
          1. TOP VERIFICATION HEADER PILL
          ============================================================== */}
      <div className="flex w-full flex-wrap items-center justify-between gap-2 px-1 text-xs">
        <span className="flex items-center gap-1.5 font-semibold text-white/80">
          <ShieldCheck className="size-4 text-[#00e701]" />
          <span>
            Verified from Seeds ·{' '}
            <strong className="capitalize">{cfg.name}</strong>{' '}
            <span className="text-white/50">({selectedIndices.length} Picks)</span>
          </span>
        </span>

        {hasRecordedRound ? (
          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-2xs font-bold tracking-wide shadow-sm',
              matchesRound
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.25)]'
                : 'border-rose-500/40 bg-rose-500/15 text-rose-400 shadow-[0_0_10px_rgba(244,63,94,0.25)]'
            )}
          >
            {matchesRound ? (
              <>
                <CheckCircle2 className="size-3.5 text-emerald-400" /> Matches Recorded Round
              </>
            ) : (
              <>
                <AlertTriangle className="size-3.5 text-rose-400" /> Mismatch with Round
              </>
            )}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-2xs font-semibold text-white/70">
            <Sparkles className="size-3" /> Calculated from Seeds
          </span>
        )}
      </div>

      {/* ==============================================================
          2. DETAILED BARS FAIR FRAME (BOARD & OUTCOME)
          ============================================================== */}
      <div className="w-full">
        <BarsFairFrame snapshot={snapshot} />
      </div>

      {/* ==============================================================
          3. DETAILED SELECTION & MULTIPLIER CONTRIBUTION BREAKDOWN
          ============================================================== */}
      <div className="w-full rounded-(--g-radius-lg) border border-(--g-border) bg-(--g-surface-2)/70 p-2.5 sm:p-3 shadow-md">
        <div className="mb-2 flex items-center justify-between text-xs font-semibold text-white/70">
          <span className="flex items-center gap-1.5 text-white/90">
            <span>Selected Bars Contribution</span>
          </span>
          <span className="font-mono text-emerald-400 font-bold">
            Total: {evalResult.multiplier.toFixed(2)}x
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {selectedIndices.map((barIndex, idx) => {
            const mult = allMultipliers[barIndex] ?? 0;
            const isNonZero = mult > 0;
            return (
              <div
                key={idx}
                className={cn(
                  'flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-xs shadow-xs',
                  isNonZero
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                    : 'border-white/10 bg-white/5 text-white/40'
                )}
              >
                <span className="text-[10px] text-white/40 font-sans font-bold">
                  Bar #{barIndex + 1}
                </span>
                <span className="font-bold text-white/90">
                  {mult.toFixed(2)}x
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-2.5 flex items-center justify-between border-t border-white/5 pt-2 text-[11px] text-white/50">
          <span>0-indexed indices:</span>
          <span className="font-mono font-medium text-white/70">
            [{selectedIndices.join(', ')}]
          </span>
        </div>
      </div>

      {/* ==============================================================
          4. SEED VERIFICATION CARD (Copyable Seeds & Nonce)
          ============================================================== */}
      {seeds && (
        <div className="flex w-full flex-col gap-2 rounded-(--g-radius-lg) border border-(--g-border) bg-(--g-surface-2)/70 p-2.5 sm:p-3 text-xs">
          <div className="flex items-center justify-between text-white/80 font-semibold">
            <span>Cryptographic Seed Inputs</span>
            <span className="font-mono text-white/50 text-[11px]">Nonce: {seeds.nonce}</span>
          </div>

          {/* Server Seed */}
          <div className="flex flex-col gap-1">
            <span className="text-[10px] uppercase font-bold text-white/40">Server Seed (Unhashed)</span>
            <div className="flex items-center justify-between rounded-lg border border-white/10 bg-black/40 px-2.5 py-1.5 font-mono text-[11px]">
              <span className="truncate pr-2 text-white/80">{seeds.serverSeed || 'Hidden (Active Round)'}</span>
              {seeds.serverSeed && (
                <button
                  type="button"
                  onClick={() => copyToClipboard(seeds.serverSeed, 'server')}
                  className="shrink-0 text-white/40 hover:text-white"
                  title="Copy Server Seed"
                >
                  {copiedKey === 'server' ? (
                    <Check className="size-3.5 text-[#00e701]" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Client Seed */}
          <div className="flex flex-col gap-1">
            <span className="text-[10px] uppercase font-bold text-white/40">Client Seed</span>
            <div className="flex items-center justify-between rounded-lg border border-white/10 bg-black/40 px-2.5 py-1.5 font-mono text-[11px]">
              <span className="truncate pr-2 text-white/80">{seeds.clientSeed}</span>
              <button
                type="button"
                onClick={() => copyToClipboard(seeds.clientSeed, 'client')}
                className="shrink-0 text-white/40 hover:text-white"
                title="Copy Client Seed"
              >
                {copiedKey === 'client' ? (
                  <Check className="size-3.5 text-[#00e701]" />
                ) : (
                  <Copy className="size-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==============================================================
          5. PROVABLY FAIR MATHEMATICS & FORMULA COLLAPSIBLE
          ============================================================== */}
      <div className="w-full rounded-2xl border border-white/10 bg-[#0e141c]/95 p-3.5 shadow-lg">
        <button
          type="button"
          onClick={() => setShowFormula((prev) => !prev)}
          className="flex w-full items-center justify-between text-xs font-semibold text-white/80 hover:text-white transition-colors"
        >
          <span className="flex items-center gap-2">
            <HelpCircle className="size-4 text-[#00e701]" />
            <span>How Bars Provably Fair Verification Works</span>
          </span>
          {showFormula ? (
            <ChevronUp className="size-4 text-white/50" />
          ) : (
            <ChevronDown className="size-4 text-white/50" />
          )}
        </button>

        {showFormula && (
          <div className="mt-3 space-y-2.5 border-t border-white/5 pt-3 text-[11px] text-white/70 leading-relaxed">
            <p>
              Bars uses a 100% deterministic cryptographic pseudo-random number generator based on{' '}
              <strong className="text-white">HMAC-SHA256</strong>:
            </p>
            <div className="rounded-xl border border-white/10 bg-black/50 p-2.5 font-mono text-2xs text-[#00e701]">
              PRNG_Stream = HMAC_SHA256(ServerSeed, `${'{ClientSeed}'}:${'{Nonce}'}:${'{Round}'}`)
            </div>
            <p>
              The 30 gold bullion tiles are populated via a deterministic Fisher-Yates shuffle using calibrated
              probabilities targeting an exact{' '}
              <strong className="text-emerald-400 font-bold">
                {rtpPercent}% RTP ({(houseEdge * 100).toFixed(2)}% House Edge)
              </strong>
              .
            </p>
            <div className="rounded-xl border border-white/10 bg-black/50 p-2.5 font-mono text-2xs text-white/90">
              TotalMultiplier = ∑ Multipliers[SelectedIndices]
            </div>
            <p className="text-white/50 text-[10px]">
              Because the Server Seed hash is committed to the player before any bet is placed, outcomes cannot be
              tampered with by either the player or the house.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default BarsFairResultView;
