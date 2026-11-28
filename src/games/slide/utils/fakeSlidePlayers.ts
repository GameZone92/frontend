import { uid } from '../../core/utils/format';
import type { SlidePlayerBet } from '../types';

const PLAYER_NAMES = [
  'Nagesh100',
  'Paras0401',
  'Rajesh_K',
  'cryptoWhale',
  'Aarav_99',
  'Midas77',
  'LuckyAce',
  'Vikram_P',
  'AlphaDegen',
  'Satoshi_Jr',
  'RohitGambles',
  'Kunal_V',
  'RahulTrader',
  'MoonShot42',
  'NeonWolf',
  'RedShift',
  'Phantom7',
  'ZenithTrader',
  'Deepak_S',
  'Sunil_99',
  'Vikas_Kumar',
  'HighRoller_IN',
  'Anand_R',
  'Gambit99',
  'DiamondHands',
  'LuckyTiger',
  'BtcMaxi',
  'ApexPredator',
];

const CURRENCIES: Array<{ code: 'INR' | 'USD' | 'USDT'; symbol: string }> = [
  { code: 'INR', symbol: '₹' },
  { code: 'INR', symbol: '₹' },
  { code: 'USDT', symbol: '₮' },
  { code: 'USD', symbol: '$' },
];

function pickTarget(): number {
  const rand = Math.random();
  // 55% safe bets: 1.10x - 1.99x
  if (rand < 0.55) {
    return Math.round((1.1 + Math.random() * 0.89) * 100) / 100;
  }
  // 30% medium bets: 2.00x - 4.99x
  if (rand < 0.85) {
    return Math.round((2.0 + Math.random() * 2.99) * 100) / 100;
  }
  // 10% high risk: 5.00x - 15.00x
  if (rand < 0.95) {
    return Math.round((5.0 + Math.random() * 10.0) * 100) / 100;
  }
  // 5% moonshots: 20x - 100x
  return Math.round((20.0 + Math.random() * 80.0) * 100) / 100;
}

function pickBet(curr: 'INR' | 'USD' | 'USDT'): number {
  if (curr === 'INR') {
    const amounts = [100, 200, 300, 500, 1000, 1500, 2000, 5000];
    return amounts[Math.floor(Math.random() * amounts.length)] ?? 500;
  }
  const amounts = [2.5, 5.0, 5.4, 10.0, 25.0, 50.0, 100.0, 250.0];
  return amounts[Math.floor(Math.random() * amounts.length)] ?? 10;
}

export function generateSingleSlidePlayer(): SlidePlayerBet {
  const isHidden = Math.random() < 0.45; // ~45% hidden players like Stake
  const name = isHidden
    ? 'Hidden'
    : PLAYER_NAMES[Math.floor(Math.random() * PLAYER_NAMES.length)] ?? 'Player';

  const curr = CURRENCIES[Math.floor(Math.random() * CURRENCIES.length)] ?? {
    code: 'INR',
    symbol: '₹',
  };
  const target = pickTarget();
  const bet = pickBet(curr.code);

  return {
    id: uid(),
    name,
    isHidden,
    currency: curr.code,
    currencySymbol: curr.symbol,
    bet,
    target,
  };
}

export function generateInitialSlidePlayers(count = 24): SlidePlayerBet[] {
  // Always include known reference players from screenshot first
  const initial: SlidePlayerBet[] = [
    {
      id: uid(),
      name: 'Nagesh100',
      isHidden: false,
      currency: 'USDT',
      currencySymbol: '₮',
      bet: 5.4,
      target: 1.14,
    },
    {
      id: uid(),
      name: 'Hidden',
      isHidden: true,
      currency: 'INR',
      currencySymbol: '₹',
      bet: 500,
      target: 3.01,
    },
    {
      id: uid(),
      name: 'Hidden',
      isHidden: true,
      currency: 'INR',
      currencySymbol: '₹',
      bet: 500,
      target: 2.01,
    },
    {
      id: uid(),
      name: 'Paras0401',
      isHidden: false,
      currency: 'INR',
      currencySymbol: '₹',
      bet: 300,
      target: 1.5,
    },
  ];

  while (initial.length < count) {
    initial.push(generateSingleSlidePlayer());
  }

  return initial;
}
