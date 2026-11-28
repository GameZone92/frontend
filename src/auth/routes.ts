export type AuthMode = 'login' | 'register';

export const AUTH_PATHS: Record<AuthMode, string> = {
  login: '/login',
  register: '/register',
};

const NEXT_PARAM = 'next';

export function isAuthPathname(pathname: string): boolean {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return clean === AUTH_PATHS.login || clean === AUTH_PATHS.register;
}

export function authModeFor(pathname: string): AuthMode | null {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === AUTH_PATHS.login) return 'login';
  if (clean === AUTH_PATHS.register) return 'register';
  return null;
}

/** Only same-origin, non-auth paths are accepted as a return target. */
function sanitizeNext(value: string | null | undefined): string | null {
  if (!value || !value.startsWith('/') || value.startsWith('//')) return null;
  const pathname = value.split(/[?#]/)[0] ?? '';
  if (isAuthPathname(pathname)) return null;
  return value;
}

/** `/login` or `/register`, carrying the page to return to afterwards. */
export function authPath(mode: AuthMode, next?: string | null): string {
  const safe = sanitizeNext(next);
  const base = AUTH_PATHS[mode];
  return safe && safe !== '/'
    ? `${base}?${NEXT_PARAM}=${encodeURIComponent(safe)}`
    : base;
}

/** Where to go once the user is signed in (or closes the page). */
export function readAuthNext(): string {
  if (typeof window === 'undefined') return '/';
  const params = new URLSearchParams(window.location.search);
  return sanitizeNext(params.get(NEXT_PARAM)) ?? '/';
}

/** The current location, for use as a `next` target. */
export function currentPath(): string {
  if (typeof window === 'undefined') return '/';
  const { pathname, search, hash } = window.location;
  return `${pathname}${search}${hash}`;
}
