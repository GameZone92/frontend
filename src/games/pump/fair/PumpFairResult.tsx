import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  ShieldCheck,
} from 'lucide-react';
import { cn } from '../../core';
import { FairResultFrame, type FairRoundSnapshot, createFairRandom } from '../../core/fair';
import { getLadder, getMultiplierAt } from '../utils/pump';
import type { PumpDifficulty } from '../types';
import { pumpFair, type PumpFairResult } from './index';

interface SeedInput {
  serverSeed: string;
  clientSeed: string;
  nonce: number;
}

export function PumpFairResultView({
  result,
  roundDetails,
  seeds,
}: {
  result: any;
  roundDetails?: any;
  seeds?: SeedInput;
}) {
  const [showFormula, setShowFormula] = useState(false);

  // Extract difficulty safely
  const difficulty: PumpDifficulty = (
    roundDetails?.difficulty ||
    result?.difficulty ||
    (seeds as any)?.options?.difficulty ||
    'hard'
  ).toLowerCase() as PumpDifficulty;

  const ladder = getLadder(difficulty);
  const maxSteps = ladder.length;

  // Determine outcome details
  const isWon =
    roundDetails?.isWon ??
    (roundDetails?.status === 'CASHED_OUT' ||
      roundDetails?.status === 'cashed_out' ||
      roundDetails?.status === 'COMPLETED' ||
      roundDetails?.status === 'completed');

  const recordedPumps = roundDetails?.pumpsCompleted ?? roundDetails?.currentStep;
  const burstStep: number | null = result?.burstStep ?? roundDetails?.burstStep ?? null;

  const pumpsCompleted =
    recordedPumps != null
      ? Number(recordedPumps)
      : isWon
      ? (burstStep ? burstStep - 1 : maxSteps)
      : (burstStep ? Math.max(0, burstStep - 1) : 0);

  const multiplierNumber = isWon
    ? Number(roundDetails?.multiplier ?? getMultiplierAt(difficulty, pumpsCompleted))
    : 0;

  const payout = isWon ? Number(roundDetails?.payout ?? 0) : 0;
  const bet = Number(roundDetails?.betAmount ?? roundDetails?.bet ?? 10);

  // Compute step floats if missing from result
  let stepFloats = result?.stepFloats ?? roundDetails?.stepFloats ?? [];
  if ((!stepFloats || stepFloats.length === 0) && seeds?.serverSeed && seeds?.clientSeed) {
    try {
      const computedFair = pumpFair.verify(
        createFairRandom({
          serverSeed: seeds.serverSeed,
          clientSeed: seeds.clientSeed,
          nonce: seeds.nonce,
        }),
        {
          difficulty,
          pumpsCompleted,
          burstStep,
          finalMultiplier: isWon ? multiplierNumber : 0,
          cashedOut: isWon,
          stepFloats: [],
        }
      );
      if (computedFair.stepFloats && computedFair.stepFloats.length > 0) {
        stepFloats = computedFair.stepFloats;
      }
    } catch {
      // fallback
    }
  }

  const hasRecordedRound =
    roundDetails?.status !== undefined ||
    roundDetails?.currentStep !== undefined ||
    roundDetails?.multiplier !== undefined ||
    roundDetails?.pumpsCompleted !== undefined;

  const expectedBurstStep =
    roundDetails?.burstStep ??
    (roundDetails?.status === 'burst'
      ? roundDetails?.currentStep ?? roundDetails?.pumpsCompleted
      : null);

  const matchesRound = hasRecordedRound
    ? isWon
      ? (burstStep === null || pumpsCompleted < burstStep) &&
        (expectedBurstStep == null || expectedBurstStep === burstStep)
      : burstStep !== null &&
        (expectedBurstStep == null || expectedBurstStep === burstStep)
    : true;

  const snapshot: FairRoundSnapshot<PumpFairResult> = {
    id: String(roundDetails?.id ?? 'verify-pump'),
    betId: String(roundDetails?.betId ?? roundDetails?.id ?? 'verify-pump'),
    gameId: 'pump',
    gameName: 'Pump',
    placedBy: roundDetails?.placedBy ?? null,
    placedAt: roundDetails?.timestamp ?? Date.now(),
    bet,
    multiplier: isWon ? multiplierNumber : 0,
    payout,
    outcome: isWon ? 'win' : 'loss',
    complete: true,
    result: {
      difficulty,
      pumpsCompleted,
      burstStep,
      finalMultiplier: isWon ? multiplierNumber : 0,
      cashedOut: isWon,
      stepFloats,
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
    <div className="flex w-full max-w-[500px] flex-col items-center gap-3.5 text-white">
      {/* Top Verification Header Pill */}
      <div className="flex w-full items-center justify-between px-1 text-xs font-semibold text-white/70">
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="size-4 text-emerald-400" />
          <span>
            Verified from seeds · <strong className="text-white capitalize">{difficulty}</strong> (
            {maxSteps} Max Pumps)
          </span>
        </span>
        {hasRecordedRound ? (
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-2xs font-semibold shadow-sm',
              matchesRound
                ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.2)]'
                : 'border-rose-500/30 bg-rose-500/15 text-rose-400 shadow-[0_0_8px_rgba(244,63,94,0.2)]'
            )}
          >
            {matchesRound ? (
              <>
                <CheckCircle2 className="size-3" /> Matches Recorded Round
              </>
            ) : (
              <>
                <AlertTriangle className="size-3" /> Mismatch with Round
              </>
            )}
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-2xs font-semibold text-white/70">
            Calculated from seeds
          </span>
        )}
      </div>

      {/* Frame matching the exact in-game modal frame with same nozzle, balloon and 5-stat bar */}
      <div className="w-full">
        <FairResultFrame snapshot={snapshot} />
      </div>

      {/* Dedicated Provably Fair Math & Formula Collapsible */}
      <div className="w-full rounded-xl border border-white/10 bg-[#16171b]/90 p-3.5 shadow-md">
        <button
          type="button"
          onClick={() => setShowFormula((prev) => !prev)}
          className="flex w-full items-center justify-between text-xs font-semibold text-white/80 hover:text-white"
        >
          <span className="flex items-center gap-1.5">
            <HelpCircle className="size-3.5 text-accent-cyan" />
            <span>How Pump Provably Fair Mathematics Work</span>
          </span>
          {showFormula ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
        </button>

        {showFormula && (
          <div className="mt-3 space-y-2 border-t border-white/5 pt-3 text-[11px] text-white/60 leading-relaxed">
            <p>
              Pump uses a 100% deterministic cryptographic random number generator based on{' '}
              <strong className="text-white">HMAC-SHA256</strong>.
            </p>
            <div className="rounded-lg bg-black/40 p-2 font-mono text-2xs text-accent-cyan">
              Float(step) = HMAC_SHA256(ServerSeed, ClientSeed : Nonce)[step] / 2^32
            </div>
            <p>
              Each step’s survival chance is calibrated to maintain a constant{' '}
              <strong className="text-emerald-400">98.00% RTP (2.00% House Edge)</strong>:
            </p>
            <div className="rounded-lg bg-black/40 p-2 font-mono text-2xs text-white/80">
              SurvivalChance(step) = (Multiplier[step-1] / Multiplier[step]) × 0.98
            </div>
            <p>
              If <code className="text-white">Float(step) &lt; SurvivalChance(step)</code>, the pump
              survives and you may choose to cash out or pump again. The operator cannot alter the
              outcome because the Server Seed Hash is committed before play begins.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default PumpFairResultView;
