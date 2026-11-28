import { io, Socket } from 'socket.io-client';
import Cookies from 'js-cookie';
import type { DoubleColor, DoubleLiveBet } from '../types';
import { appConfig } from '../../../config';

export interface DoubleInitStatePayload {
  roundId: string;
  status: 'BETTING' | 'ROLLING' | 'SETTLED';
  timeLeft: number;
  totalDuration: number;
  serverSeedHash: string;
  bets: DoubleLiveBet[];
  history: any[];
  winningNumber?: number;
  winningColor?: DoubleColor;
}

export interface DoubleSpinPayload {
  roundId: string;
  winningNumber: number;
  winningColor: DoubleColor;
  rollDurationMs: number;
  serverSeedHash: string;
}

export interface DoubleSettledPayload {
  roundId: string;
  winningNumber: number;
  winningColor: DoubleColor;
  bets: DoubleLiveBet[];
  historyItem: any;
  nextRoundInMs: number;
}

export interface DoubleTimerPayload {
  roundId: string;
  timeLeft: number;
  status: 'BETTING' | 'ROLLING' | 'SETTLED';
}

type EventListener = (...args: any[]) => void;

class DoubleSocketClient {
  private socket: Socket | null = null;
  private listeners: Map<string, Set<EventListener>> = new Map();

  private getSocketUrl(): string {
    return appConfig.socketUrl;
  }

  public connect(): Socket {
    if (this.socket && this.socket.connected) {
      return this.socket;
    }

    const token = Cookies.get('accessToken');
    const url = this.getSocketUrl();

    this.socket = io(url, {
      auth: { token: token || undefined },
      transports: ['websocket', 'polling'],
      withCredentials: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
    });

    this.socket.on('connect', () => {
      // Auto-join double room upon connection
      this.socket?.emit('double:join');
    });

    // Relay incoming events to registered listeners
    const relayEvents = [
      'double:init_state',
      'double:round_start',
      'double:timer',
      'double:bet_placed',
      'double:spin',
      'double:settled',
    ];

    for (const event of relayEvents) {
      this.socket.on(event, (data: any) => {
        this.emitLocal(event, data);
      });
    }

    return this.socket;
  }

  public disconnect(): void {
    if (this.socket) {
      this.socket.emit('double:leave');
      this.socket.disconnect();
      this.socket = null;
    }
  }

  public join(): void {
    if (this.socket && this.socket.connected) {
      this.socket.emit('double:join');
    }
  }

  public leave(): void {
    if (this.socket && this.socket.connected) {
      this.socket.emit('double:leave');
    }
  }

  public updateAuth(tokenOverride?: string): void {
    const token = tokenOverride || Cookies.get('accessToken');
    if (this.socket) {
      if ((this.socket as any).auth) {
        (this.socket as any).auth.token = token || undefined;
      }
      this.socket.emit('auth:authenticate', { token });
    }
  }

  public placeBet(
    color: DoubleColor,
    amount: number,
  ): Promise<{ success: boolean; error?: string; bet?: DoubleLiveBet; balance?: number }> {
    return new Promise((resolve) => {
      if (!this.socket || !this.socket.connected) {
        return resolve({ success: false, error: 'Socket disconnected. Reconnecting...' });
      }

      const token = Cookies.get('accessToken');

      this.socket.emit(
        'double:place_bet',
        { color, amount, token },
        (response: { success: boolean; error?: string; bet?: DoubleLiveBet; balance?: number }) => {
          resolve(response || { success: false, error: 'No response from server.' });
        },
      );
    });
  }

  public on(event: string, listener: EventListener): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(listener);

    return () => {
      this.listeners.get(event)?.delete(listener);
    };
  }

  private emitLocal(event: string, ...args: any[]): void {
    const list = this.listeners.get(event);
    if (!list) return;
    for (const listener of list) {
      try {
        listener(...args);
      } catch (err) {
        console.error(`[DoubleSocket] Error in listener for ${event}:`, err);
      }
    }
  }
}

export const doubleSocket = new DoubleSocketClient();
