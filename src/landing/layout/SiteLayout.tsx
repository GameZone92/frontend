import type { ReactNode } from 'react';
import type { GameDefinition } from '@games/types';
import { MessageCircle, User2, PlayingCardsFan, MenuIcon } from 'lucide-react';
import { Chat } from '@shared/components/chat/Chat';
import { useChatStore } from '@shared/store/chatStore';
import { useMobileMenuStore } from '@shared/store/mobileMenuStore';
import { navigateTo } from '@shared/utils/navigation';
import { LandingFooter } from '../components/LandingFooter';
import { LandingHeader } from '../components/LandingHeader';
import { LandingSidebar } from '../components/LandingSidebar';
import { StickyRequestCTA } from '../components/StickyRequestCTA';

interface SiteLayoutProps {
  games: GameDefinition[];
  /** True on the landing route; other routes link back to its sections. */
  onLanding: boolean;
  /** True on the provably-fair route (highlights its sidebar entry). */
  onProvablyFair?: boolean;
  /** True on the All Originals route (highlights its nav entries). */
  onGamesPage?: boolean;
  /** True on the profile route. */
  onProfile?: boolean;
  onSelect: (gameId: string) => void;
  onRequestQuote: (gameIds?: string[]) => void;
  /** Route content: landing sections or a game. Rendered in `.main-content`. */
  children: ReactNode;
}

interface TabItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  isChat?: boolean;
  isMenu?: boolean;
}

const MOBILE_TABS: TabItem[] = [
  { label: 'Menu', path: '#', icon: <MenuIcon size={24} />, isMenu: true },
  { label: 'Games', path: '/games', icon: <PlayingCardsFan size={24} /> },
  { label: 'Chat', path: '#', icon: <MessageCircle size={24} />, isChat: true },
  { label: 'Profile', path: '/profile', icon: <User2 size={24} /> },
];

function MobileBottomTabs({
  onLanding,
  onProvablyFair,
  onGamesPage,
  onProfile,
}: {
  onLanding: boolean;
  onProvablyFair?: boolean;
  onGamesPage?: boolean;
  onProfile?: boolean;
}) {
  const toggleDrawer = useChatStore((s) => s.toggleDrawer);
  const open = useChatStore((s) => s.open);
  const menuOpen = useMobileMenuStore((s) => s.open);
  const toggleMenu = useMobileMenuStore((s) => s.toggleMenu);

  const getActiveTab = (): string => {
    if (onLanding) return '/';
    if (onGamesPage) return '/games';
    if (onProvablyFair) return '/provably-fair';
    if (onProfile) return '/profile';
    return '';
  };

  const activePath = getActiveTab();

  return (
    <div className="mobile-bottom-tabs ">
      {MOBILE_TABS.map((tab) => {
        const isActive = tab.isChat
          ? open
          : tab.isMenu
            ? menuOpen
            : activePath === tab.path;
        return (
          <button
            key={tab.label}
            type="button"
            className={`mobile-tab ${isActive ? 'active' : ''}`}
            onClick={() => {
              if (tab.isChat) {
                toggleDrawer();
              } else if (tab.isMenu) {
                toggleMenu();
              } else {
                navigateTo(tab.path);
              }
            }}
            aria-label={tab.label}
            aria-current={isActive && !tab.isMenu ? 'page' : undefined}
            aria-expanded={tab.isMenu ? menuOpen : undefined}
          >
            <span className="mobile-tab-icon">{tab.icon}</span>
            <span className="mobile-tab-label">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * Site chrome shared by the landing page and the games: header, sidebar,
 * docked chat and footer stay mounted while the content inside
 * `.main-content` swaps.
 */
export function SiteLayout({
  games,
  onLanding,
  onProvablyFair = false,
  onGamesPage = false,
  onProfile = false,
  onSelect,
  onRequestQuote,
  children,
}: SiteLayoutProps) {
  const requestGames = () => onRequestQuote();
  const chatOpen = useChatStore((s) => s.open);

  return (
    <>
      <LandingHeader
        gameCount={games.length}
        onLanding={onLanding}
        onProvablyFair={onProvablyFair}
        onGamesPage={onGamesPage}
        onTryPreview={() => {
          const first = games[0];
          if (first) onSelect(first.id);
        }}
        onRequestQuote={requestGames}
      />
      <div className="site-row" data-chat={chatOpen ? 'open' : undefined}>
        <LandingSidebar
          games={games}
          onSelect={onSelect}
          onLanding={onLanding}
          onProvablyFair={onProvablyFair}
          onGamesPage={onGamesPage}
          onRequestQuote={requestGames}
        />
        <main className="main-content">
          {children}
          <LandingFooter
            games={games}
            onLanding={onLanding}
            onSelect={onSelect}
          />
        </main>
        <Chat />
      </div>
      {onLanding ? <StickyRequestCTA games={games} /> : null}
      <MobileBottomTabs
        onLanding={onLanding}
        onProvablyFair={onProvablyFair}
        onGamesPage={onGamesPage}
        onProfile={onProfile}
      />
    </>
  );
}
