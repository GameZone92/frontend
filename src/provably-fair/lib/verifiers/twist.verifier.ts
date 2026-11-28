import type { VerifierContext } from './types';
import {
  applyTwistSymbol,
  calculateTwistMultiplier,
  rollDeterministicSpin,
} from '../../../games/twist/utils/twist';
import type { TwistRingLevels, TwistSymbol } from '../../../games/twist/types';

export interface TwistFairResult {
  game: 'twist';
  totalSpins: number;
  finalLevels: TwistRingLevels;
  totalMultiplier: number;
  hitMultiplier?: number;
  cashoutMultiplier?: number;
  spins: {
    spinIndex: number;
    symbol: TwistSymbol;
    float: number;
  }[];
  symbol: TwistSymbol;
  outcome: 'win' | 'loss';
}

export function verifyTwist({ seeds, params }: VerifierContext): TwistFairResult {
  const spinsCount = Math.max(1, Number(seeds?.options?.spinsCount ?? params?.spinsCount ?? 1));
  const serverSeed = seeds.serverSeed;
  const clientSeed = seeds.clientSeed;
  const nonce = Number(seeds.nonce);

  let levels: TwistRingLevels = { emerald: 0, amber: 0, amethyst: 0 };
  const spins: { spinIndex: number; symbol: TwistSymbol; float: number }[] = [];

  for (let i = 0; i < spinsCount; i++) {
    const { symbol, float } = rollDeterministicSpin(serverSeed, clientSeed, nonce, i + 1);
    const evalStep = applyTwistSymbol(levels, symbol);
    levels = evalStep.next;
    spins.push({ spinIndex: i + 1, symbol, float });
    if (evalStep.isBust || evalStep.isBonus) {
      break;
    }
  }

  const totalMultiplier = calculateTwistMultiplier(levels);
  const lastSymbol = spins.length > 0 ? spins[spins.length - 1].symbol : 'neutral';
  const isLoss = totalMultiplier === 0;

  return {
    game: 'twist',
    totalSpins: spins.length,
    finalLevels: levels,
    totalMultiplier,
    symbol: lastSymbol,
    spins,
    outcome: isLoss ? 'loss' : 'win',
  };
}

