import { create } from 'zustand';
import { useAuthStore } from './authStore';
import { useDemoStore } from './demoStore';

export interface WalletState {
  balance: number;
  topUp: (amount: number) => Promise<void>;
  deduct: (amount: number) => boolean;
  credit: (amount: number) => Promise<void>;
}

// Demo mode always plays with the demo balance, whether or not someone is signed in.
const isDemoContext = () => useDemoStore.getState().enabled;

const computeBalance = (): number => {
  const demo = useDemoStore.getState();
  if (demo.enabled) return demo.balance;
  return useAuthStore.getState().user?.balance ?? 0;
};

export const useWalletStore = create<WalletState>(() => ({
  balance: computeBalance(),
  topUp: async (amount) => {
    if (isDemoContext()) {
      useDemoStore.getState().credit(amount);
      return;
    }
    await useAuthStore.getState().creditWallet(amount);
  },
  credit: async (amount) => {
    if (isDemoContext()) {
      useDemoStore.getState().credit(amount);
      return;
    }
    await useAuthStore.getState().creditWallet(amount);
  },
  deduct: (amount) => {
    if (isDemoContext()) {
      return useDemoStore.getState().deduct(amount);
    }
    return useAuthStore.getState().tryDeduct(amount);
  },
}));

const syncBalance = () => {
  const next = computeBalance();
  if (useWalletStore.getState().balance !== next) {
    useWalletStore.setState({ balance: next });
  }
};

useAuthStore.subscribe(syncBalance);
useDemoStore.subscribe(syncBalance);

