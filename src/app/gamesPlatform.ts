/**
 * Host binding for `src/games`: connects the portable games module to this
 * app's wallet, auth, demo mode, API client, audio and sign-in dialog.
 * Imported for its side effect from `main.tsx` before `App`.
 */
import { lazy } from 'react';
import { configureGamesPlatform } from '@games/core/platform';
import { api } from '@/services';
import { playBoom, playChirp, warmAudio } from '@shared/audio/synth';
import { AuthRedirect } from '@shared/components/AuthRedirect';
import { useAudioStore } from '@shared/store/audioStore';
import { useAuthStore } from '@shared/store/authStore';
import { useDemoStore } from '@shared/store/demoStore';
import { useWalletStore } from '@shared/store/walletStore';

configureGamesPlatform({
  wallet: {
    getBalance: () => useWalletStore.getState().balance,
    deduct: (amount) => useWalletStore.getState().deduct(amount),
    credit: (amount) => useWalletStore.getState().credit(amount),
    subscribe: (listener) => useWalletStore.subscribe(listener),
  },
  session: {
    hasUser: () => useAuthStore.getState().user != null,
    isAuthed: () =>
      useAuthStore.getState().user != null || useDemoStore.getState().enabled,
    getUserBalance: () => useAuthStore.getState().user?.balance ?? null,
    setUserBalance: (balance) => {
      const { user } = useAuthStore.getState();
      if (!user) return;
      const nextUser = { ...user, balance, wallet: balance };
      useAuthStore.setState((state) => ({
        user: nextUser,
        users: { ...state.users, [nextUser.email]: nextUser },
      }));
    },
    refreshUser: () => useAuthStore.getState().refreshUser(),
    getUserName: () => useAuthStore.getState().user?.name ?? null,
    subscribe: (listener) => {
      const offAuth = useAuthStore.subscribe(listener);
      const offDemo = useDemoStore.subscribe(listener);
      return () => {
        offAuth();
        offDemo();
      };
    },
  },
  demo: {
    isEnabled: () => useDemoStore.getState().enabled,
    subscribe: (listener) => useDemoStore.subscribe(listener),
  },
  api: {
    get: (url) => api.get(url),
    post: (url, body) => api.post(url, body),
  },
  sound: {
    isEnabled: () => useAudioStore.getState().enabled,
    toggle: () => useAudioStore.getState().toggle(),
    chirp: (intensity) => playChirp(intensity),
    boom: () => playBoom(),
    warm: () => warmAudio(),
    subscribe: (listener) => useAudioStore.subscribe(listener),
  },
  ui: {
    AuthPrompt: AuthRedirect,
    fairnessInfoHref: '/provably-fair/overview',
    // Lazy: the panel imports every game, which must not load before this config has run.
    AllBets: lazy(() =>
      import('@shared/components/AllBetsPanel').then((m) => ({ default: m.AllBetsPanel })),
    ),
  },
});
