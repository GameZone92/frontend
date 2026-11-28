import Cookies from 'js-cookie';
import { create } from 'zustand';
import { api } from '@/services';
import { useDemoStore } from './demoStore';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  wallet: string | number;
  balance: number;
  createdAt: number;
  updatedAt: number;
}

export interface RegisterInput {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResult {
  ok: boolean;
  error?: string;
  /** Set when a client-side check failed, so the form can mark that field. */
  field?: 'name' | 'email' | 'phone' | 'password';
  lockedUntil?: number;
}

export interface UpdateProfileInput {
  name?: string;
  phone?: string;
}

interface AuthState {
  user: AuthUser | null;
  users: Record<string, AuthUser>;
  currentEmail: string | null;
  isInitializing: boolean;
  hasInitialized: boolean;
  error: string | null;

  register: (input: RegisterInput) => Promise<AuthResult>;
  login: (input: LoginInput) => Promise<AuthResult>;
  bootstrap: () => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<AuthResult>;

  updateProfile: (input: UpdateProfileInput) => Promise<AuthResult>;
  resetWallet: () => void;
  creditWallet: (amount: number) => Promise<AuthResult>;

  adjustBalance: (delta: number) => void;
  tryDeduct: (amount: number) => boolean;
}

export const STARTING_BALANCE = 0;

const round2 = (n: number) => Math.round(n * 100) / 100;
const normalizeEmail = (e: string) => e.trim().toLowerCase();

const COOKIE_OPTIONS = {
  path: '/',
  sameSite: 'lax' as const,
  secure: typeof window !== 'undefined' && window.location.protocol === 'https:',
};

function getCookieValue(name: string): string | undefined {
  if (typeof window === 'undefined') return undefined;
  return Cookies.get(name);
}

function persistSessionCookies(data: unknown): void {
  if (typeof window === 'undefined') return;

  const accessToken =
    (data as { accessToken?: string } | undefined)?.accessToken ??
    (data as { tokens?: { accessToken?: string } } | undefined)?.tokens?.accessToken;
  const refreshToken =
    (data as { refreshToken?: string } | undefined)?.refreshToken ??
    (data as { tokens?: { refreshToken?: string } } | undefined)?.tokens?.refreshToken;

  if (accessToken) {
    Cookies.set('accessToken', accessToken, COOKIE_OPTIONS);
  }
  if (refreshToken) {
    Cookies.set('refreshToken', refreshToken, COOKIE_OPTIONS);
  }
}

function clearSessionCookies(): void {
  if (typeof window === 'undefined') return;
  Cookies.remove('accessToken', COOKIE_OPTIONS);
  Cookies.remove('refreshToken', COOKIE_OPTIONS);
}

function parseBalance(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) return round2(value);
  if (typeof value === 'string') {
    const parsed = Number.parseFloat(value);
    return Number.isFinite(parsed) ? round2(parsed) : STARTING_BALANCE;
  }
  return STARTING_BALANCE;
}

function normalizeUser(raw: unknown, fallback?: Partial<AuthUser>): AuthUser {
  const payload = (raw ?? {}) as Partial<AuthUser> & {
    wallet?: string | number;
    balance?: string | number;
    created_at?: string;
    updated_at?: string;
    createdAt?: number;
    updatedAt?: number;
  };

  const email = normalizeEmail(payload.email ?? fallback?.email ?? '');
  const createdAtValue =
    payload.createdAt ??
    (payload.created_at ? Date.parse(payload.created_at) : undefined) ??
    fallback?.createdAt ??
    Date.now();
  const updatedAtValue =
    payload.updatedAt ??
    (payload.updated_at ? Date.parse(payload.updated_at) : undefined) ??
    fallback?.updatedAt ??
    createdAtValue;

  return {
    id: payload.id ?? fallback?.id ?? '',
    name: payload.name ?? fallback?.name ?? '',
    email,
    phone: payload.phone ?? fallback?.phone ?? '',
    is_active: payload.is_active ?? fallback?.is_active ?? true,
    created_at: payload.created_at ?? fallback?.created_at ?? new Date(createdAtValue).toISOString(),
    updated_at: payload.updated_at ?? fallback?.updated_at ?? new Date(updatedAtValue).toISOString(),
    wallet: payload.wallet ?? payload.balance ?? fallback?.wallet ?? fallback?.balance ?? STARTING_BALANCE,
    balance: parseBalance(payload.wallet ?? payload.balance ?? fallback?.wallet ?? fallback?.balance ?? STARTING_BALANCE),
    createdAt: createdAtValue,
    updatedAt: updatedAtValue,
  };
}

export const NAME_MIN_LENGTH = 2;
export const NAME_MAX_LENGTH = 50;
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 64;

const NAME_REGEX = /^[\p{L}][\p{L}\s.'-]{0,49}$/u;

const EMAIL_REGEX =
  /^[A-Za-z0-9](?:[A-Za-z0-9._%+-]*[A-Za-z0-9])?@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/;

export function validateName(n: string): string | null {
  const trimmed = (n ?? '').trim();
  if (trimmed.length < NAME_MIN_LENGTH) {
    return `Name must be at least ${NAME_MIN_LENGTH} characters.`;
  }
  if (trimmed.length > NAME_MAX_LENGTH) {
    return `Name must be at most ${NAME_MAX_LENGTH} characters.`;
  }
  if (!/^\p{L}/u.test(trimmed)) return 'Name must start with a letter.';
  if (!NAME_REGEX.test(trimmed)) {
    return 'Name can only contain letters, spaces, hyphens, apostrophes and periods.';
  }
  return null;
}

export function validateEmail(e: string): string | null {
  const v = (e ?? '').trim();
  if (!v) return 'Enter your email address.';
  if (v.length > 254) return 'Email is too long.';
  if (v.includes('..')) return 'Email cannot contain consecutive dots.';
  if (!EMAIL_REGEX.test(v)) return 'Enter a valid email address.';
  return null;
}

export function validatePhone(p: string): string | null {
  const v = (p ?? '').trim();
  if (!v) return null;
  if (!/^[+\d\s()-]+$/.test(v)) {
    return 'Phone number contains invalid characters.';
  }
  const digits = v.replace(/\D/g, '');
  if (digits.length < 10) return 'Phone number must have at least 10 digits.';
  if (digits.length > 15) return 'Phone number is too long.';
  return null;
}

export function validatePassword(p: string): string | null {
  const v = p ?? '';
  if (v.length < PASSWORD_MIN_LENGTH) {
    return `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`;
  }
  if (v.length > PASSWORD_MAX_LENGTH) {
    return `Password must be at most ${PASSWORD_MAX_LENGTH} characters.`;
  }
  const missing: string[] = [];
  if (!/[A-Z]/.test(v)) missing.push('an uppercase letter');
  if (!/[a-z]/.test(v)) missing.push('a lowercase letter');
  if (!/\d/.test(v)) missing.push('a number');
  if (!/[!@#$%^&*(),.?":{}|<>_\-+=/\\[\]~`';]/.test(v)) {
    missing.push('a special character');
  }
  if (missing.length === 0) return null;
  if (missing.length === 1) return `Password needs ${missing[0]}.`;
  const last = missing.pop() as string;
  return `Password needs ${missing.join(', ')} and ${last}.`;
}

export function passwordStrength(p: string): 0 | 1 | 2 | 3 | 4 {
  if (!p) return 0;
  let score = 0;
  if (p.length >= PASSWORD_MIN_LENGTH) score++;
  if (p.length >= 12) score++;
  let classes = 0;
  if (/[A-Z]/.test(p)) classes++;
  if (/[a-z]/.test(p)) classes++;
  if (/\d/.test(p)) classes++;
  if (/[!@#$%^&*(),.?":{}|<>_\-+=/\\[\]~`';]/.test(p)) classes++;
  if (classes >= 2) score++;
  if (classes >= 4) score++;
  return Math.min(4, score) as 0 | 1 | 2 | 3 | 4;
}

let inFlightUserPromise: Promise<AuthResult> | null = null;
let lastUserFetchTime = 0;
const USER_FETCH_THROTTLE_MS = 2000;

export const useAuthStore = create<AuthState>()((set, get) => ({
  user: null,
  users: {},
  currentEmail: null,
  isInitializing: false,
  hasInitialized: false,
  error: null,

  register: async (input) => {
    const nameErr = validateName(input.name);
    if (nameErr) return { ok: false, error: nameErr, field: 'name' };
    const emailErr = validateEmail(input.email);
    if (emailErr) return { ok: false, error: emailErr, field: 'email' };
    const phoneErr = validatePhone(input.phone);
    if (phoneErr) return { ok: false, error: phoneErr, field: 'phone' };
    const passErr = validatePassword(input.password);
    if (passErr) return { ok: false, error: passErr, field: 'password' };

    try {
      const response = await api.post('/users/signup', {
        name: input.name.trim(),
        email: input.email.trim(),
        phone: input.phone.trim(),
        password: input.password,
      });
      const payload = response.data as {
        message?: string;
        error?: string;
        user?: unknown;
        accessToken?: string;
        refreshToken?: string;
        tokens?: { accessToken?: string; refreshToken?: string };
      };

      if (!payload.user) {
        return { ok: false, error: payload.error ?? payload.message ?? 'Sign up failed.' };
      }

      const normalizedUser = normalizeUser(payload.user);
      persistSessionCookies(payload);
      set((state) => ({
        user: normalizedUser,
        currentEmail: normalizedUser.email,
        users: { ...state.users, [normalizedUser.email]: normalizedUser },
        error: null,
      }));
      return { ok: true };
    } catch (error: unknown) {
      const message =
        (error as { response?: { data?: { error?: string; message?: string } } }).response?.data?.error ??
        (error as { response?: { data?: { error?: string; message?: string } } }).response?.data?.message ??
        (error as { message?: string }).message ??
        'Sign up failed.';
      return { ok: false, error: String(message) };
    }
  },

  login: async (input) => {
    const emailErr = validateEmail(input.email);
    if (emailErr) return { ok: false, error: emailErr };
    const passErr = validatePassword(input.password);
    if (passErr) return { ok: false, error: passErr };

    try {
      const response = await api.post('/users/signin', input);
      const payload = response.data as {
        message?: string;
        error?: string;
        user?: unknown;
        accessToken?: string;
        refreshToken?: string;
        tokens?: { accessToken?: string; refreshToken?: string };
      };

      if (!payload.user) {
        return { ok: false, error: payload.error ?? payload.message ?? 'Sign in failed.' };
      }

      const normalizedUser = normalizeUser(payload.user);
      persistSessionCookies(payload);
      set((state) => ({
        user: normalizedUser,
        currentEmail: normalizedUser.email,
        users: { ...state.users, [normalizedUser.email]: normalizedUser },
        error: null,
      }));
      return { ok: true };
    } catch (error: unknown) {
      const message =
        (error as { response?: { data?: { error?: string; message?: string } } }).response?.data?.error ??
        (error as { response?: { data?: { error?: string; message?: string } } }).response?.data?.message ??
        (error as { message?: string }).message ??
        'Sign in failed.';
      return { ok: false, error: String(message) };
    }
  },

  bootstrap: async () => {
    if (get().isInitializing || get().hasInitialized) return;

    set({ isInitializing: true, error: null });

    try {
      if (inFlightUserPromise) {
        await inFlightUserPromise;
        return;
      }

      inFlightUserPromise = (async () => {
        const response = await api.get('/users/me');
        lastUserFetchTime = Date.now();
        const payload = response.data as { user?: unknown; message?: string; error?: string };
        if (!payload.user) {
          throw new Error(payload.error ?? payload.message ?? 'Unable to load profile.');
        }

        const normalizedUser = normalizeUser(payload.user);
        set((state) => ({
          user: normalizedUser,
          currentEmail: normalizedUser.email,
          users: { ...state.users, [normalizedUser.email]: normalizedUser },
          error: null,
        }));
        return { ok: true as const };
      })();

      await inFlightUserPromise;
    } catch (error: unknown) {
      const hasSessionCookie = Boolean(getCookieValue('accessToken') || getCookieValue('refreshToken'));
      if (!hasSessionCookie) {
        set({ user: null, currentEmail: null, users: {}, error: null });
      } else {
        set({ user: null, currentEmail: null, users: {}, error: 'Session expired. Please sign in again.' });
      }
      clearSessionCookies();
    } finally {
      inFlightUserPromise = null;
      set({ isInitializing: false, hasInitialized: true });
    }
  },

  logout: async () => {
    try {
      await api.get('/users/signout');
    } catch {
      // Continue cleanup even if the backend rejects the sign-out request.
    } finally {
      inFlightUserPromise = null;
      lastUserFetchTime = 0;
      clearSessionCookies();
      set({ user: null, currentEmail: null, users: {}, error: null });
    }
  },

  refreshUser: async () => {
    // 1. In-flight Request Deduplication: reuse running request if already pending
    if (inFlightUserPromise) {
      return inFlightUserPromise;
    }

    // 2. Throttle: If fetched within the last 2 seconds and user exists, reuse cached session state
    const now = Date.now();
    if (now - lastUserFetchTime < USER_FETCH_THROTTLE_MS && get().user) {
      return { ok: true };
    }

    inFlightUserPromise = (async () => {
      try {
        const response = await api.get('/users/me');
        lastUserFetchTime = Date.now();
        const payload = response.data as { user?: unknown; message?: string; error?: string };
        if (!payload.user) {
          return { ok: false, error: payload.error ?? payload.message ?? 'Unable to refresh profile.' };
        }

        const normalizedUser = normalizeUser(payload.user);
        set((state) => ({
          user: normalizedUser,
          currentEmail: normalizedUser.email,
          users: { ...state.users, [normalizedUser.email]: normalizedUser },
          error: null,
        }));
        return { ok: true };
      } catch (error: unknown) {
        const message =
          (error as { response?: { data?: { error?: string; message?: string } } }).response?.data?.error ??
          (error as { response?: { data?: { error?: string; message?: string } } }).response?.data?.message ??
          (error as { message?: string }).message ??
          'Unable to refresh profile.';
        return { ok: false, error: String(message) };
      } finally {
        inFlightUserPromise = null;
      }
    })();

    return inFlightUserPromise;
  },

  updateProfile: async (input) => {
    const { user } = get();
    if (!user) return { ok: false, error: 'Not signed in.' };

    const nextUser = normalizeUser({
      ...user,
      name: input.name ?? user.name,
      phone: input.phone ?? user.phone,
    }, user);

    set((state) => ({
      user: nextUser,
      currentEmail: nextUser.email,
      users: { ...state.users, [nextUser.email]: nextUser },
      error: null,
    }));

    try {
      const response = await api.patch('/users/me', {
        name: input.name ?? user.name,
        phone: input.phone ?? user.phone,
      });
      const payload = response.data as { user?: unknown; message?: string; error?: string };
      if (payload.user) {
        const refreshedUser = normalizeUser(payload.user, nextUser);
        set((state) => ({
          user: refreshedUser,
          currentEmail: refreshedUser.email,
          users: { ...state.users, [refreshedUser.email]: refreshedUser },
          error: null,
        }));
      }
      return { ok: true };
    } catch (error: unknown) {
      const message =
        (error as { response?: { data?: { error?: string; message?: string } } }).response?.data?.error ??
        (error as { response?: { data?: { error?: string; message?: string } } }).response?.data?.message ??
        (error as { message?: string }).message ??
        'Unable to update profile.';
      return { ok: false, error: String(message) };
    }
  },

  resetWallet: () => {
    const { user } = get();
    if (!user) return;
    const nextUser = { ...user, balance: STARTING_BALANCE, wallet: STARTING_BALANCE };
    set((state) => ({
      user: nextUser,
      currentEmail: nextUser.email,
      users: { ...state.users, [nextUser.email]: nextUser },
    }));
  },

  creditWallet: async (amount) => {
    const { user } = get();
    if (!user) return { ok: false, error: 'Not signed in.' };
    if (amount <= 0) return { ok: false, error: 'Amount must be greater than 0.' };

    try {
      const response = await api.post('/wallet/credit', { amount });
      const payload = response.data as {
        message?: string;
        error?: string;
        user?: unknown;
        balance?: string | number;
        wallet?: string | number | { balance?: string | number };
      };

      const creditedBalance =
        typeof payload.wallet === 'object' && payload.wallet !== null && 'balance' in payload.wallet
          ? payload.wallet.balance
          : payload.balance ?? payload.wallet;

      const baseUser = payload.user ? normalizeUser(payload.user, user) : user;
      const nextUser = normalizeUser(
        {
          ...baseUser,
          wallet: creditedBalance ?? baseUser.wallet,
          balance: creditedBalance ?? baseUser.balance,
        },
        baseUser,
      );

      set((state) => ({
        user: nextUser,
        currentEmail: nextUser.email,
        users: { ...state.users, [nextUser.email]: nextUser },
        error: null,
      }));

      return { ok: true };
    } catch (error: unknown) {
      const message =
        (error as { response?: { data?: { error?: string; message?: string } } }).response?.data?.error ??
        (error as { response?: { data?: { error?: string; message?: string } } }).response?.data?.message ??
        (error as { message?: string }).message ??
        'Unable to credit wallet.';
      return { ok: false, error: String(message) };
    }
  },

  adjustBalance: (delta) => {
    const { user } = get();
    if (!user) return;
    const nextUser = { ...user, balance: round2(user.balance + delta), wallet: round2(user.balance + delta) };
    set((state) => ({
      user: nextUser,
      currentEmail: nextUser.email,
      users: { ...state.users, [nextUser.email]: nextUser },
    }));
  },

  tryDeduct: (amount) => {
    const { user } = get();
    if (!user) return false;
    if (amount <= 0 || amount > user.balance) return false;
    const nextUser = { ...user, balance: round2(user.balance - amount), wallet: round2(user.balance - amount) };
    set((state) => ({
      user: nextUser,
      currentEmail: nextUser.email,
      users: { ...state.users, [nextUser.email]: nextUser },
    }));
    return true;
  },
}));

export const useCurrentUser = () =>
  useAuthStore((s) => (s.currentEmail ? (s.users[s.currentEmail] ?? s.user) : s.user));

export const useIsAuthed = () => {
  const signedIn = useAuthStore((s) => s.user != null);
  const demoOn = useDemoStore((s) => s.enabled);
  return signedIn || demoOn;
};
