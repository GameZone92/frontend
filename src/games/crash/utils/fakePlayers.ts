import type { FakePlayer } from '../types';
import { uid } from '../../core/utils/format';

const NAMES = [
  'cryptoKing',
  'moonShot',
  'rocketMan',
  'diamondHands',
  'paperHands',
  'whaleAlert',
  'degen42',
  'lucky7',
  'midas',
  'ace_high',
  'risk_it',
  'cashGod',
  'apexPredator',
  'satoshi_jr',
  'nightTrader',
  'voltage',
  'icePhoenix',
  'gambit',
  'kairos',
  'orion',
  'nova',
  'phantom',
  'silvermane',
  'redshift',
  'zenith',
];

function pickName(): string {
  return NAMES[Math.floor(Math.random() * NAMES.length)] ?? 'player';
}

export function generateFakePlayers(count: number): FakePlayer[] {
  const players: FakePlayer[] = [];
  const used = new Set<string>();
  for (let i = 0; i < count; i += 1) {
    let name = pickName();
    let attempts = 0;
    while (used.has(name) && attempts < 5) {
      name = `${pickName()}${Math.floor(Math.random() * 99)}`;
      attempts += 1;
    }
    used.add(name);

    const bet = Math.round((Math.random() * 480 + 20) * 100) / 100;
    const greedy = Math.random() < 0.4;
    const target = greedy
      ? Math.round((Math.random() * 17 + 3) * 100) / 100
      : Math.round((Math.random() * 1.8 + 1.2) * 100) / 100;

    players.push({
      id: uid(),
      name,
      bet,
      cashedOutAt: null,
      cashOutTarget: target,
      status: 'playing',
    });
  }
  return players;
}
