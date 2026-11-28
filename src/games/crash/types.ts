export type GameStatus = 'idle' | 'countdown' | 'running' | 'crashed';

export interface Round {
  id: string;
  crashPoint: number;
  bet: number;
  cashedOutAt: number | null;
  payout: number;
  timestamp: number;
}

export interface FakePlayer {
  id: string;
  name: string;
  bet: number;
  cashedOutAt: number | null;
  cashOutTarget: number;
  status: 'playing' | 'cashed' | 'lost';
}
