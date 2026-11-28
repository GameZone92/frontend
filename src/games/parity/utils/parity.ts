import type {
  ParityBets,
  ParityBetType,
  ParityColor,
  ParityNumber,
  ParityRoadItem,
  ParityRoundResult,
  ParitySize,
  ParityWinningBetDetail,
} from '../types';

export const PARITY_MULTIPLIERS = {
  green: 1.96,
  red: 1.96,
  greenPure: 1.96,
  greenHalf: 1.96,
  redPure: 1.96,
  redHalf: 1.96,
  violet: 4.5,
  number: 9.0,
  big: 1.96,
  small: 1.96,
} as const;

export const NUMBER_COLORS: Record<number, ParityColor[]> = {
  0: ['violet', 'red'],
  1: ['green'],
  2: ['red'],
  3: ['green'],
  4: ['red'],
  5: ['violet', 'green'],
  6: ['red'],
  7: ['green'],
  8: ['red'],
  9: ['green'],
};

export function getParityColors(num: number): ParityColor[] {
  return NUMBER_COLORS[num] ?? ['green'];
}

export function getParitySize(num: number): ParitySize {
  return num >= 5 ? 'big' : 'small';
}

export function isColorWon(betColor: ParityColor, winningNumber: number): boolean {
  const colors = getParityColors(winningNumber);
  return colors.includes(betColor);
}

export function getMultiplierForBet(betType: ParityBetType, winningNumber: number): number {
  if (typeof betType === 'number') {
    return betType === winningNumber ? PARITY_MULTIPLIERS.number : 0;
  }

  if (betType === 'big') {
    return winningNumber >= 5 ? PARITY_MULTIPLIERS.big : 0;
  }

  if (betType === 'small') {
    return winningNumber < 5 ? PARITY_MULTIPLIERS.small : 0;
  }

  if (betType === 'violet') {
    return winningNumber === 0 || winningNumber === 5 ? PARITY_MULTIPLIERS.violet : 0;
  }

  if (betType === 'green') {
    return [1, 3, 5, 7, 9].includes(winningNumber) ? PARITY_MULTIPLIERS.green : 0;
  }

  if (betType === 'red') {
    return [0, 2, 4, 6, 8].includes(winningNumber) ? PARITY_MULTIPLIERS.red : 0;
  }

  return 0;
}

export function calculateParityPayout(
  bets: ParityBets,
  winningNumber: number,
): ParityRoundResult {
  const winningColors = getParityColors(winningNumber);
  const size = getParitySize(winningNumber);

  let totalStake = 0;
  let totalPayout = 0;
  const winningBets: ParityWinningBetDetail[] = [];

  for (const [key, stake] of Object.entries(bets)) {
    if (stake == null || stake <= 0) continue;
    const betType: ParityBetType = isNaN(Number(key))
      ? (key as ParityBetType)
      : (Number(key) as ParityNumber);

    totalStake += stake;
    const mult = getMultiplierForBet(betType, winningNumber);
    if (mult > 0) {
      const payout = Math.round(stake * mult * 100) / 100;
      totalPayout += payout;
      winningBets.push({
        betType,
        stake,
        multiplier: mult,
        payout,
      });
    }
  }

  totalStake = Math.round(totalStake * 100) / 100;
  totalPayout = Math.round(totalPayout * 100) / 100;
  const netProfit = Math.round((totalPayout - totalStake) * 100) / 100;

  const kind: ParityRoundResult['kind'] =
    totalPayout > totalStake ? 'win' : totalPayout > 0 ? 'push' : 'loss';

  return {
    kind,
    winningNumber,
    winningColors,
    size,
    totalStake,
    totalPayout,
    netProfit,
    winningBets,
  };
}

const PARITY_WEIGHTS: Record<number, number> = {
  0: 5,
  1: 10,
  2: 10,
  3: 10,
  4: 10,
  5: 5,
  6: 10,
  7: 10,
  8: 10,
  9: 10,
};

export function drawParityNumber(random: () => number): number {
  // [TESTING_MODE]: Forced 5 on every round to test UI display.
  // const FORCE_TEST_FIVE = true;
  // if (FORCE_TEST_FIVE) {
  //   return 5;
  // }

  let r = random() * 90;
  for (let num = 0; num <= 9; num++) {
    const w = PARITY_WEIGHTS[num]!;
    if (r < w) return num;
    r -= w;
  }
  return 1;
}

export function formatPeriodId(baseDate: Date, seq: number): string {
  const y = baseDate.getFullYear();
  const m = String(baseDate.getMonth() + 1).padStart(2, '0');
  const d = String(baseDate.getDate()).padStart(2, '0');
  const s = String(seq).padStart(4, '0');
  return `${y}${m}${d}${s}`;
}

const SAMPLE_PARITY_NUMBERS = [
  6, 9, 2, 4, 1, 8, 3, 7, 8, 2, 0, 8, 7, 4, 9, 1, 7, 3, 1, 6, 2,
  2, 4, 1, 3, 5, 8, 9, 4, 1, 7, 2, 6, 3, 9, 8, 6, 1, 4, 2, 8, 1,
  3, 4, 1, 7, 2, 8, 9, 6, 0, 3, 1, 4, 2, 8, 7, 5, 6, 9, 3, 8, 1,
];

export function generateInitialRoad(count = 42, endingSeq = 1042): ParityRoadItem[] {
  const baseDate = new Date();
  const items: ParityRoadItem[] = [];

  for (let i = 0; i < count; i++) {
    const seq = endingSeq - i;
    const num = SAMPLE_PARITY_NUMBERS[i % SAMPLE_PARITY_NUMBERS.length]!;
    items.push({
      id: `road-${seq}`,
      periodId: formatPeriodId(baseDate, seq),
      periodSeq: seq,
      number: num,
      colors: getParityColors(num),
      size: getParitySize(num),
    });
  }

  return items;
}

export function sanitizeParityRoad(
  rawRoad: ParityRoadItem[],
  fallbackEndingSeq = 1042,
): { road: ParityRoadItem[]; latestSeq: number } {
  if (!rawRoad || rawRoad.length === 0) {
    const fresh = generateInitialRoad(42, fallbackEndingSeq);
    return { road: fresh, latestSeq: fallbackEndingSeq };
  }

  // Find the highest sequence number present in rawRoad
  let maxSeq = fallbackEndingSeq;
  for (const item of rawRoad) {
    if (typeof item.periodSeq === 'number' && item.periodSeq > maxSeq) {
      maxSeq = item.periodSeq;
    } else if (item.periodId) {
      const match = item.periodId.match(/(\d{4})$/);
      if (match && match[1]) {
        const parsed = parseInt(match[1], 10);
        if (!isNaN(parsed) && parsed > maxSeq) {
          maxSeq = parsed;
        }
      }
    }
  }

  const baseDate = new Date();
  const sanitized: ParityRoadItem[] = rawRoad.map((item, idx) => {
    const seq = maxSeq - idx;
    return {
      ...item,
      periodSeq: seq,
      periodId: formatPeriodId(baseDate, seq),
      colors: getParityColors(item.number),
      size: getParitySize(item.number),
    };
  });

  return { road: sanitized, latestSeq: maxSeq };
}

export interface ParityContinuousColumn {
  id: string;
  color: 'green' | 'red';
  items: ParityRoadItem[];
}

export function buildContinuousRoad(road: ParityRoadItem[], limit = 60): ParityContinuousColumn[] {
  // road is stored newest first, so reverse to chronological order (oldest to newest)
  const chronological = road.slice(0, limit).reverse();
  const columns: ParityContinuousColumn[] = [];

  for (const item of chronological) {
    // Primary streak color:
    // Green family: 1, 3, 5, 7, 9 (5 has green+violet)
    // Red family: 0, 2, 4, 6, 8 (0 has red+violet)
    const primaryColor: 'green' | 'red' = item.colors.includes('green') ? 'green' : 'red';
    const lastCol = columns[columns.length - 1];

    if (lastCol && lastCol.color === primaryColor) {
      lastCol.items.push(item);
    } else {
      columns.push({
        id: `col-${item.id}`,
        color: primaryColor,
        items: [item],
      });
    }
  }

  return columns;
}

