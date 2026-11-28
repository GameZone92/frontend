import { lazy } from 'react';
import {
  registerFairGame,
  snapshotForRow,
  type FairRoundSnapshot,
} from '../../core/fair';
import { TWIST_THEME } from '../theme';
import type { TwistFairResult, TwistRoundResult } from '../types';
import { applyTwistSymbol, calculateTwistMultiplier, rollDeterministicSpin, rollTwistSymbol } from '../utils/twist';

export const TWIST_GAME_ID = 'twist';
export const TWIST_GAME_NAME = 'Twist';

export const twistFair = registerFairGame<TwistFairResult>({
  id: TWIST_GAME_ID,
  name: TWIST_GAME_NAME,
  theme: TWIST_THEME,
  Frame: lazy(() =>
    import('./TwistFairFrame').then((m) => ({ default: m.TwistFairFrame })),
  ),
  verify: (random, base) => {
    const anyBase = base as any;
    const explicitCount =
      anyBase?.totalSpins ??
      anyBase?.spinsCount ??
      anyBase?.result?.totalSpins ??
      anyBase?.result?.spinsCount;
    const historyCount =
      (Array.isArray(anyBase?.result?.spins) && anyBase.result.spins.length > 0 ? anyBase.result.spins.length : 0) ||
      (Array.isArray(anyBase?.result?.symbolHistory) && anyBase.result.symbolHistory.length > 0 ? anyBase.result.symbolHistory.length : 1);
    const totalSpins = Math.max(1, explicitCount ?? historyCount);

    const serverSeed =
      anyBase?.seeds?.serverSeed ||
      anyBase?.serverSeed ||
      anyBase?.result?.serverSeed ||
      '';
    const clientSeed =
      anyBase?.seeds?.clientSeed ||
      anyBase?.clientSeed ||
      anyBase?.result?.clientSeed ||
      '';
    const nonce = Number(
      anyBase?.seeds?.nonce ??
        anyBase?.nonce ??
        anyBase?.result?.nonce ??
        0
    );

    let levels = { emerald: 0, amber: 0, amethyst: 0 };
    const spins = [];

    for (let i = 0; i < totalSpins; i++) {
      const roll =
        serverSeed && clientSeed
          ? rollDeterministicSpin(serverSeed, clientSeed, nonce, i + 1)
          : rollTwistSymbol(random);
      const evalStep = applyTwistSymbol(levels, roll.symbol);
      levels = evalStep.next;
      spins.push({ spinIndex: i + 1, symbol: roll.symbol, float: roll.float });
      if (evalStep.isBust || evalStep.isBonus) {
        break;
      }
    }

    const totalMultiplier = calculateTwistMultiplier(levels);
    const lastSymbol = spins.length > 0 ? spins[spins.length - 1].symbol : undefined;
    const isSettledWin = (base as any)?.outcome === 'win' || (base as any)?.result?.outcome === 'win';

    return {
      clientSeed,
      serverSeed,
      nonce,
      spins,
      totalSpins: spins.length,
      finalLevels: levels,
      totalMultiplier,
      hitMultiplier: (base as any)?.result?.hitMultiplier ?? (base as any)?.hitMultiplier,
      cashoutMultiplier: (base as any)?.result?.cashoutMultiplier ?? (base as any)?.cashoutMultiplier,
      symbol: lastSymbol ?? (base as any)?.result?.symbol,
      outcome: (base as any)?.outcome ?? (isSettledWin ? 'win' : 'loss'),
      status: 'settled',
      bet: (base as any)?.bet ?? 0,
      payout: (base as any)?.payout ?? 0,
    };
  },
  fingerprint: (r) =>
    `${r.finalLevels?.emerald ?? 0}:${r.finalLevels?.amber ?? 0}:${r.finalLevels?.amethyst ?? 0}`,
  describe: (r) =>
    `Twist · ${r.totalSpins} Spins · Final ${r.totalMultiplier.toFixed(2)}x`,
});

export const twistResultOf = (r: TwistRoundResult): TwistFairResult => {
  const isCashedOut = r.status === 'settled' && r.outcome === 'win' && (r.payout ?? 0) > 0;
  const isLoss = r.outcome === 'loss' || r.symbol === 'dark_gem' || r.symbol === 'neutral';
  const mult = isLoss ? 0 : (r.hitMultiplier !== undefined && r.hitMultiplier > 0 ? r.hitMultiplier : (r.cashoutMultiplier || 0));
  const actualPayout = isCashedOut ? (r.payout ?? 0) : 0;
  const isActiveRound = r.status === 'active';
  return {
    clientSeed: r.clientSeed ?? '',
    serverSeed: isActiveRound ? '' : (r.serverSeed ?? ''),
    nonce: r.nonce ?? 0,
    spins: (Array.isArray(r.symbolHistory) ? r.symbolHistory : []).map((s) => ({
      symbol: s,
      float: 0.5,
    })),
    totalSpins: Number(r.spinsCount) > 0 ? Number(r.spinsCount) : (Array.isArray(r.symbolHistory) && r.symbolHistory.length > 0 ? r.symbolHistory.length : 1),
    spinsCount: Number(r.spinsCount) > 0 ? Number(r.spinsCount) : (Array.isArray(r.symbolHistory) && r.symbolHistory.length > 0 ? r.symbolHistory.length : 1),
    steps: (r as any).steps || [],
    finalLevels: r.finalLevels || (r as any).levels || { emerald: 0, amber: 0, amethyst: 0 },
    totalMultiplier: mult,
    hitMultiplier: r.hitMultiplier,
    cashoutMultiplier: r.cashoutMultiplier,
    symbol: r.symbol,
    outcome: r.outcome,
    status: r.status,
    bet: r.bet,
    payout: actualPayout,
  };
};

export function twistRoundSnapshot(
  r: TwistRoundResult,
): FairRoundSnapshot<TwistFairResult> {
  const isCashedOut = r.status === 'settled' && r.outcome === 'win' && (r.payout ?? 0) > 0;
  const actualPayout = isCashedOut ? (r.payout ?? 0) : 0;
  const isLoss = r.outcome === 'loss' || r.symbol === 'dark_gem' || r.symbol === 'neutral';
  const displayMult = isLoss
    ? 0
    : isCashedOut
      ? (r.cashoutMultiplier || r.multiplier || 0)
      : (r.hitMultiplier !== undefined && r.hitMultiplier > 0 ? r.hitMultiplier : (r.multiplier || 0));
  const isActiveRound = r.status === 'active';
  const seeds =
    r.serverSeedHash && r.clientSeed
      ? {
          serverSeedHash: r.serverSeedHash,
          serverSeed: isActiveRound ? null : (r.serverSeed ?? null),
          clientSeed: r.clientSeed,
          nonce: r.nonce ?? 0,
          source: 'server' as const,
        }
      : null;

  return snapshotForRow(r.id, () => ({
    id: r.id,
    gameId: TWIST_GAME_ID,
    gameName: TWIST_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.bet,
    multiplier: displayMult,
    payout: actualPayout,
    outcome: r.outcome,
    result: twistResultOf(r),
    seeds,
  }));
}
