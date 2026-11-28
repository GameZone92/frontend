import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ErrorBoundary } from '@shared/components/ErrorBoundary';
import { GameLayout } from '@shared/components/layout/GameLayout';
import { SoundToggle } from '@shared/components/SoundToggle';
import { DemoToggle } from '@shared/components/DemoToggle';
import { useAuthStore } from '@shared/store/authStore';
import { navigateTo } from '@shared/utils/navigation';
import { useRequestDockStore } from '@shared/store/requestDockStore';
import { games, gameMap } from '@games/installedGames';
import { GamesPage } from './landing/GamesPage';
import { LandingPageContent } from './landing/LandingPageContent';
import { SiteLayout } from './landing/layout/SiteLayout';
import { ProvablyFairPage } from './provably-fair/ProvablyFairPage';
import { BrowserRouter } from 'react-router';
import { AuthPage } from './auth/AuthPage';
import {
  authModeFor,
  authPath,
  readAuthNext,
  type AuthMode,
} from './auth/routes';
import {
  DEFAULT_PROVABLY_FAIR_TAB,
  PROVABLY_FAIR_BASE,
  isProvablyFairTab,
  provablyFairPath,
  type ProvablyFairTab,
} from './provably-fair/routes';

const LANDING_ID = '__home__';
const GAMES_ID = '__games__';
const PROFILE_ID = '__profile__';
const DESIGN_ID = '__design__';
const PROVABLY_FAIR_ID = '__provably_fair__';
const AUTH_ID = '__auth__';
const GAME_PREFIX = 'game';
const GAME_PATHS: Record<string, string> = { 'color-orbit': 'ring-of-fortune', sicbo: 'sicbo-multiplayer' };
const GAME_IDS_BY_PATH = Object.fromEntries(
  Object.entries(GAME_PATHS).map(([id, path]) => [path, id]),
);

const SESSION_START_KEY = 'winpeer_session_start';
const QUOTE_AUTO_SHOWN_KEY = 'winpeer_quote_auto_shown';
const QUOTE_REQUESTS_KEY = 'winpeer_quote_requests';
const QUOTE_AUTO_DELAY_MS = 60_000;

const ProfilePage = lazy(() =>
  import('./profile/ProfilePage').then((m) => ({ default: m.ProfilePage })),
);

const DesignSystemPage = lazy(() =>
  import('./design-system/DesignSystemPage').then((m) => ({
    default: m.DesignSystemPage,
  })),
);

const SINGLE_GAME_MODE = games.length === 1;
const homeFallbackId = (): string =>
  SINGLE_GAME_MODE && games[0] ? games[0].id : LANDING_ID;

function isProvablyFairPath(parts: string[]): boolean {
  return `/${parts[0]}` === PROVABLY_FAIR_BASE && parts.length <= 2;
}

function readProvablyFairTab(): ProvablyFairTab {
  if (typeof window === 'undefined') return DEFAULT_PROVABLY_FAIR_TAB;
  const segment = window.location.pathname.split('/').filter(Boolean)[1];
  return isProvablyFairTab(segment) ? segment : DEFAULT_PROVABLY_FAIR_TAB;
}

function readAuthMode(): AuthMode {
  if (typeof window === 'undefined') return 'login';
  return authModeFor(window.location.pathname) ?? 'login';
}

function readActiveId(): string {
  if (typeof window === 'undefined') return homeFallbackId();

  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const parts = pathname.split('/').filter(Boolean);

  if (pathname === '/' || pathname === '') return homeFallbackId();
  if (parts[0] === 'games' && parts.length === 1) return GAMES_ID;
  if (parts[0] === 'profile' && parts.length === 1) return PROFILE_ID;
  if (parts[0] === 'design-system' && parts.length === 1) return DESIGN_ID;
  if (isProvablyFairPath(parts)) return PROVABLY_FAIR_ID;
  if (authModeFor(pathname)) return AUTH_ID;
  if (parts[0] === 'embed' && parts[1] && gameMap.has(parts[1])) {
    return parts[1];
  }
  if (parts[0] === GAME_PREFIX && parts[1]) {
    const id = GAME_IDS_BY_PATH[parts[1]] ?? parts[1];
    if (gameMap.has(id)) return id;
  }
  if (parts.length === 1 && gameMap.has(parts[0]!)) {
    return parts[0]!;
  }

  return homeFallbackId();
}

function isEmbedMode(): boolean {
  if (typeof window === 'undefined') return false;
  const searchParams = new URLSearchParams(window.location.search);
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  return searchParams.get('embed') === 'true' || pathname.startsWith('/embed');
}

function canonicalPathFor(id: string): string {
  if (id === LANDING_ID) return '/';
  if (id === GAMES_ID) return '/games';
  if (id === PROFILE_ID) return '/profile';
  if (id === DESIGN_ID) return '/design-system';
  if (id === PROVABLY_FAIR_ID) return provablyFairPath(readProvablyFairTab());
  if (id === AUTH_ID) return authPath(readAuthMode(), readAuthNext());
  return `/game/${GAME_PATHS[id] ?? id}`;
}

function canonicalizeCurrentLocation() {
  if (typeof window === 'undefined') return;
  if (isEmbedMode()) return;

  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const parts = pathname.split('/').filter(Boolean);
  const current = `${window.location.pathname}${window.location.search}`;

  let canonical = '/';

  if (pathname === '/' || pathname === '') {
    canonical = '/';
  } else if (parts[0] === 'games' && parts.length === 1) {
    canonical = '/games';
  } else if (parts[0] === 'profile' && parts.length === 1) {
    canonical = '/profile';
  } else if (parts[0] === 'design-system' && parts.length === 1) {
    canonical = '/design-system';
  } else if (isProvablyFairPath(parts)) {
    canonical = `${provablyFairPath(readProvablyFairTab())}${window.location.search}`;
  } else if (authModeFor(pathname)) {
    canonical = authPath(readAuthMode(), readAuthNext());
  } else if (parts[0] === GAME_PREFIX && parts[1]) {
    const id = GAME_IDS_BY_PATH[parts[1]] ?? parts[1];
    if (gameMap.has(id)) canonical = `/game/${GAME_PATHS[id] ?? id}`;
  } else if (parts.length === 1 && gameMap.has(parts[0]!)) {
    canonical = `/game/${GAME_PATHS[parts[0]!] ?? parts[0]!}`;
  }

  if (current !== canonical) {
    navigateTo(canonical, true);
  }
}

function GameSuspenseFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-100 items-center justify-center px-4 pb-10 sm:px-6"
    >
      <div className="flex flex-col items-center gap-3">
        <span className="size-7 animate-spin rounded-full border-2 border-primary/25 border-t-primary" />
        <span className="text-sm text-muted">Loading...</span>
      </div>
    </div>
  );
}

export default function App() {
  const [activeId, setActiveId] = useState<string>(readActiveId);
  const [provablyFairTab, setProvablyFairTab] =
    useState<ProvablyFairTab>(readProvablyFairTab);
  const [authMode, setAuthMode] = useState<AuthMode>(readAuthMode);
  const isAuthed = useAuthStore((s) => s.currentEmail != null);
  const bootstrap = useAuthStore((s) => s.bootstrap);

  const openQuote = useCallback((ids?: string[]) => {
    try {
      sessionStorage.setItem(QUOTE_AUTO_SHOWN_KEY, '1');
    } catch {
      void 0;
    }
    useRequestDockStore.getState().openWithIds(ids);
  }, []);

  useEffect(() => {
    canonicalizeCurrentLocation();
  }, []);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(QUOTE_AUTO_SHOWN_KEY)) return;
      const existingRequests = localStorage.getItem(QUOTE_REQUESTS_KEY);
      if (existingRequests) {
        const parsed = JSON.parse(existingRequests) as unknown;
        if (Array.isArray(parsed) && parsed.length > 0) return;
      }
    } catch {
      return;
    }

    let start: number;
    try {
      const stored = sessionStorage.getItem(SESSION_START_KEY);
      if (stored) {
        start = Number.parseInt(stored, 10);
      } else {
        start = Date.now();
        sessionStorage.setItem(SESSION_START_KEY, String(start));
      }
    } catch {
      start = Date.now();
    }

    const remaining = Math.max(0, QUOTE_AUTO_DELAY_MS - (Date.now() - start));

    const timeoutId = window.setTimeout(() => {
      try {
        if (sessionStorage.getItem(QUOTE_AUTO_SHOWN_KEY)) return;
        sessionStorage.setItem(QUOTE_AUTO_SHOWN_KEY, '1');
      } catch {
        return;
      }
      useRequestDockStore.getState().openWithIds();
    }, remaining);

    return () => window.clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  useEffect(() => {
    const onChange = () => {
      setActiveId(readActiveId());
      setProvablyFairTab(readProvablyFairTab());
      setAuthMode(readAuthMode());
    };
    window.addEventListener('popstate', onChange);
    return () => {
      window.removeEventListener('popstate', onChange);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const target = window.location.hash.slice(1);
    if (!target) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      return;
    }
    // Arrived via a section link (e.g. /#faq from a game): wait for the
    // landing content to mount, then scroll to it.
    let tries = 0;
    let timer: number | undefined;
    const scrollToTarget = () => {
      const el = document.getElementById(target);
      if (el) {
        el.scrollIntoView({ behavior: 'auto', block: 'start' });
      } else if (++tries < 40) {
        timer = window.setTimeout(scrollToTarget, 50);
      }
    };
    scrollToTarget();
    return () => window.clearTimeout(timer);
  }, [activeId]);

  const navigate = useCallback((id: string) => {
    navigateTo(canonicalPathFor(id));
  }, []);

  useEffect(() => {
    if (!(activeId === PROFILE_ID && !isAuthed)) return;
    // The auth page brings the user back here once they sign in (or the session restores).
    const id = window.setTimeout(
      () => navigateTo(authPath('login', '/profile'), true),
      0,
    );
    return () => window.clearTimeout(id);
  }, [activeId, isAuthed]);

  const isLanding = activeId === LANDING_ID;
  const isGamesPage = activeId === GAMES_ID;
  const isProfile = activeId === PROFILE_ID;
  const isDesign = activeId === DESIGN_ID;
  const isProvablyFair = activeId === PROVABLY_FAIR_ID;
  const isAuth = activeId === AUTH_ID;
  const def =
    isLanding || isGamesPage || isProfile || isDesign || isProvablyFair || isAuth
      ? null
      : gameMap.get(activeId);

  const subtitle = isLanding
    ? 'Game Hub'
    : isGamesPage
      ? 'All Games'
      : isProfile
        ? 'Account'
        : isDesign
          ? 'Design System'
          : isProvablyFair
            ? 'Provably Fair'
            : (def?.subtitle ?? 'Multi-Games');

  // Landing, all originals, games, provably fair and profile share the site layout (header / sidebar / footer stay
  // mounted); only the content inside its .main-content swaps per route.
  const inSite =
    isLanding || isGamesPage || isProvablyFair || isProfile || def != null;

  const routeContent = (
    <AnimatePresence mode="wait">
      <motion.div
        key={activeId}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.28, ease: [0.18, 0.84, 0.31, 1] }}
      >
        {isAuth ? (
          <AuthPage mode={authMode} gameCount={games.length} />
        ) : isLanding ? (
          <LandingPageContent onSelect={navigate} onRequestQuote={openQuote} />
        ) : isGamesPage ? (
          <GamesPage
            games={games}
            onSelect={navigate}
            onBack={() => navigate(LANDING_ID)}
          />
        ) : isProvablyFair ? (
          <ProvablyFairPage
            tab={provablyFairTab}
            onTabChange={(tab) => navigateTo(provablyFairPath(tab))}
          />
        ) : isDesign ? (
          <ErrorBoundary>
            <Suspense fallback={<GameSuspenseFallback />}>
              <DesignSystemPage onBack={() => navigate(LANDING_ID)} />
            </Suspense>
          </ErrorBoundary>
        ) : isProfile ? (
          <ErrorBoundary>
            <Suspense fallback={<GameSuspenseFallback />}>
              <ProfilePage
                onSignedOut={() => navigate(LANDING_ID)}
                onBack={() => navigate(LANDING_ID)}
              />
            </Suspense>
          </ErrorBoundary>
        ) : def ? (
          <ErrorBoundary>
            <Suspense fallback={<GameSuspenseFallback />}>
              <def.Content />
            </Suspense>
          </ErrorBoundary>
        ) : null}
      </motion.div>
    </AnimatePresence>
  );

  if (isEmbedMode() && def) {
    return (
      <main className="min-h-screen w-full bg-bg-base text-fg p-2 sm:p-4 flex items-center justify-center">
        <ErrorBoundary>
          <Suspense fallback={<GameSuspenseFallback />}>
            <def.Content />
          </Suspense>
        </ErrorBoundary>
      </main>
    );
  }

  return (
    <BrowserRouter>
      <GameLayout
        bare={inSite || isDesign || isAuth}
        subtitle={subtitle}
        onBrandClick={() => navigate(LANDING_ID)}
        headerExtras={
          <>
            <DemoToggle />
            <SoundToggle />
          </>
        }
      >
        {inSite ? (
          <SiteLayout
            games={games}
            onLanding={isLanding}
            onProvablyFair={isProvablyFair}
            onGamesPage={isGamesPage}
            onProfile={isProfile}
            onSelect={navigate}
            onRequestQuote={openQuote}
          >
            {routeContent}
          </SiteLayout>
        ) : (
          routeContent
        )}

      </GameLayout>
    </BrowserRouter>
  );
}
