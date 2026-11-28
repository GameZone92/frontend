import { type ReactNode } from 'react';
import { Wallet } from './Wallet';
import { Button } from './ui/Button';
import { Heading, Paragraph } from './ui';

interface HeaderProps {
  extras?: ReactNode;
  subtitle?: string;
  onBrandClick?: () => void;
}

export function Header({
  extras,
  subtitle = 'Multi-Games',
  onBrandClick,
}: HeaderProps) {
  const brand = (
    <div className="flex items-center gap-3">
      <div className="relative">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-green via-accent-cyan to-accent-purple text-bg-950 shadow-glow">
          <svg
            viewBox="0 0 24 24"
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 18 L10 10 L14 14 L20 6" />
            <path d="M14 6h6v6" />
          </svg>
        </div>
        <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-bg-950 bg-accent-green animate-pulse" />
      </div>
      <div className="text-left leading-tight">
        <Heading as="h1" variant="brand" className="text-left">
          <span className="text-gradient-aurora">GameZone</span>
          <span className="text-accent-green">.</span>
        </Heading>
        <Paragraph
          variant="caption"
          className="text-left font-semibold uppercase tracking-[0.32em]"
        >
          {subtitle}
        </Paragraph>
      </div>
    </div>
  );

  return (
    <header className="flex items-center justify-between gap-4 px-4 py-5 sm:px-6">
      {onBrandClick ? (
        <Button
          type="button"
          variant="plain"
          size="none"
          onClick={onBrandClick}
          aria-label="Go to home"
          className="rounded-2xl transition-transform active:scale-[0.98]"
        >
          {brand}
        </Button>
      ) : (
        brand
      )}

      <div className="flex items-center gap-2">
        {extras}
        <Wallet />
      </div>
    </header>
  );
}
