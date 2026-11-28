import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const DEMO_STARTING_BALANCE = 1000;

interface DemoState {
  enabled: boolean;
  balance: number;

  toggle: () => void;
  setEnabled: (v: boolean) => void;

  credit: (amount: number) => void;
  deduct: (amount: number) => boolean;
  reset: () => void;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export const useDemoStore = create<DemoState>()(
  persist(
    (set, get) => ({
      enabled: true,
      balance: DEMO_STARTING_BALANCE,

      toggle: () =>
        set((s) => ({
          enabled: !s.enabled,
          balance: !s.enabled && s.balance <= 0 ? DEMO_STARTING_BALANCE : s.balance,
        })),
      setEnabled: (v) => set({ enabled: v }),

      credit: (amount) => {
        if (!Number.isFinite(amount) || amount === 0) return;
        set((s) => ({ balance: round2(s.balance + amount) }));
      },
      deduct: (amount) => {
        if (!Number.isFinite(amount) || amount <= 0) return true;
        const s = get();
        if (s.balance < amount) return false;
        set({ balance: round2(s.balance - amount) });
        return true;
      },
      reset: () =>
        set({ balance: DEMO_STARTING_BALANCE }),
    }),
    {
      name: 'winpeer-demo',
      version: 2,
      migrate: (persisted, version) => {
        const s = (persisted ?? {}) as Partial<DemoState>;
        if (version < 2) {
          return { ...s, enabled: true };
        }
        return s;
      },
    },
  ),
);
