import { type ReactNode } from 'react';
import { Header } from '@shared/components/Header';

interface GameLayoutProps {
  children: ReactNode;
  subtitle?: string;
  headerExtras?: ReactNode;
  onBrandClick?: () => void;
  /** Renders children without the shared header / decorative background (the landing page brings its own). */
  bare?: boolean;
}

export function GameLayout({
  children,
  subtitle,
  headerExtras,
  onBrandClick,
  bare = false,
}: GameLayoutProps) {
  // The chat is docked by SiteLayout (see Chat.tsx); other layouts have none.
  if (bare) {
    return (
      <div className="min-h-dvh bg-(--background-light) text-foreground">
        {children}
      </div>
    );
  }

  return (
    <div className="relative min-h-dvh overflow-hidden bg-bg-950 text-white">
      <div aria-hidden className="aurora" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-grid opacity-[0.18]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
      />

      <div className="relative z-10 mx-auto max-w-7xl">
        <Header
          subtitle={subtitle ?? 'Multi-Games'}
          extras={headerExtras}
          onBrandClick={onBrandClick}
        />

        {children}
      </div>
    </div>
  );
}
