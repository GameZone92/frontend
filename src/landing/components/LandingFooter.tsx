import { ArrowRight, Mail } from 'lucide-react';
import type { GameDefinition } from '@games/types';
import { Button, Heading, Link, Paragraph, Tag } from '@shared/components/ui';
import { SOCIAL_LINKS } from '../data/catalog';
import { Brand } from './Brand';
import { navigateTo } from '@shared/utils/navigation';
import { provablyFairPath } from '@/provably-fair/routes';
import { sectionLink } from '../layout/siteNav';

interface LandingFooterProps {
  games: GameDefinition[];
  onSelect: (id: string) => void;
  /** True on the landing route (anchors scroll in place instead of navigating home). */
  onLanding: boolean;
}

const PLATFORM_LINKS = [
  { label: 'Pricing', id: 'pricing' },
  { label: 'Licensing', id: 'how-it-works' },
  { label: 'Support', id: 'faq' },
];

export const SocialIcon = ({ icon }: { icon: (typeof SOCIAL_LINKS)[number]['icon'] }) => {
  switch (icon) {
    case 'x':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M18.244 2H21l-6.527 7.46L22 22h-6.828l-5.32-6.937L3.6 22H1l7.064-8.07L1.5 2h6.914l4.79 6.34L18.244 2zm-2.4 18h1.65L7.36 4H5.6l10.244 16z" />
        </svg>
      );
    case 'github':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.5 2 2 6.6 2 12.3c0 4.6 2.9 8.4 7 9.8.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.4-3.4-1.4-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.6-1.4-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.2-.4-1.3.1-2.6 0 0 .8-.3 2.7 1 .8-.2 1.7-.3 2.5-.3.8 0 1.7.1 2.5.3 1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.6.6.7 1 1.6 1 2.7 0 3.8-2.3 4.7-4.6 5 .4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5 4.1-1.4 7-5.2 7-9.8C22 6.6 17.5 2 12 2z" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.48-.9 1.63-1.85 3.36-1.85 3.59 0 4.25 2.37 4.25 5.45v6.29zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45C23.2 24 24 23.23 24 22.28V1.72C24 .77 23.2 0 22.22 0z" />
        </svg>
      );
    case 'mail':
      return <Mail />;
  }
};

export function LandingFooter({ games, onSelect, onLanding }: LandingFooterProps) {
  return (
    <>
      <div className="footer-cta">
        <div>
          <Tag as="div" variant="eyebrow-accent" live>
            Available now · {games.length} games
          </Tag>
          <Heading variant="cta">Need games for your platform?</Heading>
          <Paragraph variant="small">
            Pick the games you need, get clean self-contained code, ship in
            days.
          </Paragraph>
        </div>
        <Button asChild>
          <Link variant="plain" {...sectionLink('catalog', onLanding)}>
            Browse Catalog <ArrowRight />
          </Link>
        </Button>
      </div>
      <footer className="footer">
        <div className="footer-grid">
          <div className="footer-brand">
            <Brand variant="brand" />
            <Paragraph variant="small">
              Production-ready original games for operators. Each game ships as a
              self-contained React module — pick what you need, leave the rest.
              Play every game free in the demo, then license the source once.
              Provably fair, with a year of updates included.
            </Paragraph>
          </div>
          <div className="footer-column col-span-2">
            <Heading as="h4" variant="label">
              Games
            </Heading>
            <div className="grid grid-cols-2 gap-x-6">
              {games.slice(0, 8).map((g) => (
                <Link
                  key={g.id}
                  variant="footer"
                  href={`/game/${g.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelect(g.id);
                  }}
                >
                  {g.name}
                </Link>
              ))}
            </div>
          </div>
          <div className="footer-column">
            <Heading as="h4" variant="label">
              Platform
            </Heading>
            {/* Grid like the Games column: grid items' margins don't collapse,
                so both columns get the same link spacing. */}
            <div className="grid">
              {PLATFORM_LINKS.map((l) => (
                <Link key={l.label} variant="footer" {...sectionLink(l.id, onLanding)}>
                  {l.label}
                </Link>
              ))}
              <Link
                variant="footer"
                href={provablyFairPath('overview')}
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo(provablyFairPath('overview'));
                }}
              >
                Provably fair
              </Link>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 GameZone. All rights reserved.</span>
          <span className="flex items-center gap-2">
            {SOCIAL_LINKS.map((s) => (
              <Link
                key={s.label}
                variant="social"
                href={s.href}
                aria-label={s.label}
                title={s.label}
                external={s.external}
              >
                <SocialIcon icon={s.icon} />
              </Link>
            ))}
          </span>
        </div>
      </footer>
    </>
  );
}
