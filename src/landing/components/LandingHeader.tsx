import { useEffect, useRef, forwardRef, type ReactNode } from 'react';
import { ArrowLeft, MenuIcon, MessageCircle } from 'lucide-react';
import { Wallet } from '@shared/components/Wallet';
import { useChatStore } from '@shared/store/chatStore';
import { useMobileMenuStore } from '@shared/store/mobileMenuStore';
import { Button, Link } from '@shared/components/ui';
import { NAV_LINKS, SOCIAL_LINKS } from '../data/catalog';
import { SocialIcon } from './LandingFooter';
import { navigateTo } from '@shared/utils/navigation';
import { provablyFairPath } from '@/provably-fair/routes';
import { useCatalogFilterStore } from '../store/catalogFilterStore';
import { useActiveTab } from '../layout/useActiveTab';
import { Brand } from './Brand';
import { ORIGINALS_PATH, sectionLink } from '../layout/siteNav';
import { DemoToggle } from '@/shared/components/DemoToggle';

/** Mirrors the sidebar's EXPLORE GAMES and YOUR PLATFORM entries. */
// const MOBILE_CATEGORIES: { label: string; category: Category }[] = [
//   { label: 'All originals', category: 'All games' },
//   { label: 'Instant games', category: 'Instant' },
//   { label: 'Card games', category: 'Cards' },
//   { label: 'Lottery games', category: 'Lottery' },
// ];

const MOBILE_SECTIONS = [
  // { label: 'How it works', id: 'how-it-works', tab: 'how' },
  { label: 'Pricing & licences', id: 'pricing', tab: 'licences' },
  { label: 'Tech stack', id: 'stack', tab: 'stack' },
  { label: 'Common questions', id: 'faq', tab: 'faq' },
];

interface LandingHeaderProps {
  gameCount: number;
  /** True on the landing route (anchors scroll in place instead of navigating home). */
  onLanding: boolean;
  /** True on the provably-fair route. */
  onProvablyFair?: boolean;
  /** True on the All Originals route. */
  onGamesPage?: boolean;
  /** Extra controls (demo / sound toggles) rendered before the wallet. */
  extras?: ReactNode;
  onTryPreview: () => void;
  onRequestQuote: () => void;
}

interface MobileNavProps {
  onLanding: boolean;
  onProvablyFair: boolean;
  onGamesPage: boolean;
  closeMenu: () => void;
}

/** Mobile menu: same links and active state as the sidebar. */
const MobileNav = forwardRef<HTMLElement, MobileNavProps>(
  function MobileNav(
    {
      onLanding,
      onProvablyFair,
      onGamesPage,
      closeMenu,
    }: MobileNavProps,
    ref,
  ) {
    const setCategory = useCatalogFilterStore((s) => s.setCategory);
    // const category = useCatalogFilterStore((s) => s.category);
    // const setCategory = useCatalogFilterStore((s) => s.setCategory);
    const [tab, activate] = useActiveTab(onLanding);

    /** Section anchor that also pins its tab as active once clicked. */
    const nav = (id: string, tabKey: string, after?: () => void) =>
      sectionLink(id, onLanding, () => {
        after?.();
        if (onLanding) activate(tabKey);
        closeMenu();
      });
    const help = nav('faq', 'help');

    return (
      <nav
        ref={ref}
        className="mobile-nav"
        aria-label="Mobile navigation"
      >
        <div className="flex items-center justify-between mb-4">
          <div className='flex items-center'>
            <Button
              variant="ghost"
              size="icon"
              onClick={closeMenu}
              aria-label="Close navigation"
            >
              <ArrowLeft size={20} />
            </Button>
            <Brand variant="brand" />
          </div>          
        </div>
        <div className="border-b border-border mb-4" />
      <Link
        variant="mobile"
        {...nav('catalog', 'catalog')}
        data-active={tab === 'catalog'}
      >
        Game catalogue
      </Link>
      <Link
        variant="mobile"
        href={ORIGINALS_PATH}
        data-active={onGamesPage}
        onClick={(e) => {
          e.preventDefault();
          setCategory('All games');
          closeMenu();
          navigateTo(ORIGINALS_PATH);
        }}
      >
        All originals
      </Link>
      {MOBILE_SECTIONS.map((l) => (
        <Link
          key={l.label}
          variant="mobile"
          {...nav(l.id, l.tab)}
          data-active={tab === l.tab}
        >
          {l.label}
        </Link>
      ))}
      <Link
        variant="mobile"
        {...help}
        onClick={(e) => {
          if (onLanding) {
            e.preventDefault();
            window.scrollTo({
              top: document.documentElement.scrollHeight,
              behavior: 'smooth',
            });
          }
          help.onClick(e);
        }}
        data-active={tab === 'help'}
      >
        Help &amp; support
      </Link>
      <Link
        variant="mobile"
        href={provablyFairPath('overview')}
        data-active={onProvablyFair}
        onClick={(e) => {
          e.preventDefault();
          closeMenu();
          navigateTo(provablyFairPath('overview'));
        }}
      >
        Provably fair
      </Link>
      <div className="flex w-full xs:flex flex-wrap items-center gap-2 md:hidden">
        <DemoToggle />
      </div>
      {/* `.mobile-nav a` adds link padding; social icons are fixed-size boxes, so reset it */}
      <div className="mt-auto flex items-center gap-2 border-t border-border pt-4 [&_a]:p-0!">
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
      </div>
    </nav>
  );
});

/**
 * Opens / closes the docked chat column. Hidden below `md`, where the bottom
 * tabs carry the chat entry instead.
 */
function ChatToggle() {
  const open = useChatStore((s) => s.open);
  const unread = useChatStore((s) => s.unread);
  const toggleDrawer = useChatStore((s) => s.toggleDrawer);

  return (
    <Button
      type="button"
      variant="secondary"
      size="icon-lg"
      onClick={toggleDrawer}
      aria-pressed={open}
      aria-label={
        open
          ? 'Close chat'
          : unread > 0
            ? `Open chat (${unread} new ${unread === 1 ? 'message' : 'messages'})`
            : 'Open chat'
      }
      className="relative hidden md:inline-flex aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:hover:bg-primary-hover"
    >
      <MessageCircle className="size-4.5" aria-hidden />
      {unread > 0 && !open ? (
        <span
          aria-hidden
          className="absolute -right-1 -top-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-destructive px-1 text-2xs font-semibold tabular-nums text-foreground ring-2 ring-sidebar"
        >
          {unread > 99 ? '99+' : unread}
        </span>
      ) : null}
    </Button>
  );
}

/**
 * Opens the mobile-nav drawer. Shown only between 768px and 1200px (see
 * `.menu-trigger`): wider screens have the sidebar, narrower ones the bottom
 * tabs' Menu tab.
 */
function MenuToggle() {
  const open = useMobileMenuStore((s) => s.open);
  const toggleMenu = useMobileMenuStore((s) => s.toggleMenu);

  return (
    <Button
      type="button"
      variant="secondary"
      size="icon-lg"
      onClick={toggleMenu}
      aria-expanded={open}
      aria-label={open ? 'Close menu' : 'Open menu'}
      className="menu-trigger"
    >
      <MenuIcon className="size-4.5" aria-hidden />
    </Button>
  );
}

export function LandingHeader({
  gameCount,
  onLanding,
  onProvablyFair = false,
  onGamesPage = false,
  extras,
  onTryPreview,
  onRequestQuote,
}: LandingHeaderProps) {
  const menuOpen = useMobileMenuStore((s) => s.open);
  const closeMenu = useMobileMenuStore((s) => s.closeMenu);
  const navRef = useRef<HTMLElement>(null);
  const setCategory = useCatalogFilterStore((s) => s.setCategory);

  // Currently unused but kept for future use
  void gameCount;
  void extras;
  void onTryPreview;
  void onRequestQuote;

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMenu();
    };
    window.addEventListener('keydown', onKey);

    const scrollY = window.scrollY;
    const prevPosition = document.body.style.position;
    const prevTop = document.body.style.top;
    const prevWidth = document.body.style.width;
    const prevOverflow = document.body.style.overflow;
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.position = prevPosition;
      document.body.style.top = prevTop;
      document.body.style.width = prevWidth;
      document.body.style.overflow = prevOverflow;
      window.scrollTo(0, scrollY);
    };
  }, [menuOpen, closeMenu]);

  // The drawer only exists below 1200px; growing past that while it is open
  // would leave it hidden with the page still scroll-locked.
  useEffect(() => {
    if (!menuOpen) return;
    const mq = window.matchMedia('(min-width: 1200px)');
    const onChange = () => {
      if (mq.matches) closeMenu();
    };
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [menuOpen, closeMenu]);

  // Animate drawer open/close
  useEffect(() => {
    if (menuOpen && navRef.current) {
      // Small delay to ensure the DOM is ready before adding the open class
      const timeout = setTimeout(() => {
        navRef.current?.classList.add('open');
      }, 10);
      return () => clearTimeout(timeout);
    } else if (!menuOpen && navRef.current) {
      navRef.current.classList.remove('open');
    }
    return undefined;
  }, [menuOpen]);

  return (
    <>
      <header className="app-header">
        <Brand variant="brand" />
        <nav className="header-links" aria-label="Main navigation">
          {NAV_LINKS.map((l) =>
            l.id === 'catalog' ? (
              <Link
                key={l.id}
                variant="nav"
                href={ORIGINALS_PATH}
                data-active={onGamesPage}
                onClick={(e) => {
                  e.preventDefault();
                  setCategory('All games');
                  navigateTo(ORIGINALS_PATH);
                }}
              >
                {l.label}
              </Link>
            ) : (
              <Link key={l.id} variant="nav" {...sectionLink(l.id, onLanding)}>
                {l.label}
              </Link>
            ),
          )}
        </nav>
        <div className="header-actions">
          {/* <Tag variant="status" live>
            {gameCount} games, all yours
          </Tag> */}
          <div className="contents ">
            {/* <SoundToggle /> */}
            <div className='block'>
              <DemoToggle compact />
            </div>
            <ChatToggle />
            <Wallet />
            <MenuToggle />
          </div>
        </div>
      </header>
      {menuOpen && (
        <>
          <div
            className="mobile-nav-overlay"
            onClick={closeMenu}
            aria-hidden="true"
          />
          <MobileNav
            ref={navRef}
            onLanding={onLanding}
            onProvablyFair={onProvablyFair}
            onGamesPage={onGamesPage}
            closeMenu={closeMenu}
          />
        </>
      )}
    </>
  );
}
