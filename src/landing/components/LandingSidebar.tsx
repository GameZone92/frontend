import {
  ArrowRight,
  Check,
  ChevronRight,
  Code2,
  Gamepad2,
  Gem,
  Layers,
  ShieldCheck,
  ShieldHalf,
  Sparkles,
  Spade,
  Trophy,
  Zap,
  type LucideIcon,
  HeadphonesIcon,
} from 'lucide-react';
import type { GameDefinition } from '@games/types';
import { Button, Heading, Link, Paragraph, Tag } from '@shared/components/ui';
import type { Category } from '../data/catalog';
import { navigateTo } from '@shared/utils/navigation';
import { provablyFairPath } from '@/provably-fair/routes';
import { ORIGINALS_PATH, sectionLink } from '../layout/siteNav';
import { useActiveTab } from '../layout/useActiveTab';
import { useCatalogFilterStore } from '../store/catalogFilterStore';
import { OriginalsMenu } from './OriginalsMenu';

interface LandingSidebarProps {
  games: GameDefinition[];
  /** Launches a game (from the All Originals hover menu). */
  onSelect: (gameId: string) => void;
  /** True on the landing route (anchors scroll in place instead of navigating home). */
  onLanding: boolean;
  /** True on the provably-fair route. */
  onProvablyFair?: boolean;
  /** True on the All Originals route. */
  onGamesPage?: boolean;
  onRequestQuote: () => void;
}

const EXPLORE: { label: string; icon: LucideIcon; category: Category }[] = [
  { label: 'All Originals', icon: Sparkles, category: 'All games' },
  { label: 'Instant Games', icon: Zap, category: 'Instant' },
  { label: 'Card Games', icon: Spade, category: 'Cards' },
  { label: 'Lottery Games', icon: Trophy, category: 'Lottery' },
];

const sideLabel =
  'mx-3 mb-2 mt-6 text-xs font-semibold text-muted-foreground';

export function LandingSidebar({
  games,
  onSelect,
  onLanding,
  onProvablyFair = false,
  onGamesPage = false,
  onRequestQuote,
}: LandingSidebarProps) {
  const category = useCatalogFilterStore((s) => s.category);
  const setCategory = useCatalogFilterStore((s) => s.setCategory);
  const [tab, activate] = useActiveTab(onLanding);

  /** Section anchor that also pins its tab as active once clicked. */
  const nav = (id: string, tabKey: string, after?: () => void) =>
    sectionLink(id, onLanding, () => {
      after?.();
      if (onLanding) activate(tabKey);
    });

  const help = nav('faq', 'help');

  return (
    <aside className="sidebar">
      <Link
        variant="side"
        {...nav('catalog', 'catalog')}
        data-active={tab === 'catalog'}
      >
        <Gamepad2 />
        Game Catalogue <Tag variant="count">{games.length}</Tag>
      </Link>

      <div className={sideLabel}>Explore Games</div>
      {EXPLORE.map(({ label, icon: Icon, category: target }) => {
        const allOriginals = target === 'All games';
        const link = (
          <Link
            key={target}
            variant="side"
            href={ORIGINALS_PATH}
            data-active={onGamesPage && category === target}
            onClick={(e) => {
              e.preventDefault();
              setCategory(target);
              navigateTo(ORIGINALS_PATH);
            }}
          >
            <Icon />
            {label}
            {allOriginals ? <ChevronRight className="ml-auto" /> : null}
          </Link>
        );
        return allOriginals ? (
          <OriginalsMenu key={target} games={games} onSelect={onSelect}>
            {link}
          </OriginalsMenu>
        ) : (
          link
        );
      })}

      <div className={sideLabel}>Your Platform</div>
      {/* <Link
        variant="side"
        {...nav('how-it-works', 'how')}
        data-active={tab === 'how'}
      >
        <Package />
        How it works
      </Link> */}
      <Link
        variant="side"
        {...nav('pricing', 'licences')}
        data-active={tab === 'licences'}
      >
        <Gem />
        Pricing &amp; Licences
      </Link>
      <Link
        variant="side"
        {...nav('stack', 'stack')}
        data-active={tab === 'stack'}
      >
        <Code2 />
        Tech Stack
      </Link>
      <Link
        variant="side"
        {...nav('faq', 'faq')}
        data-active={tab === 'faq'}
      >
        <Layers />
        FAQ
      </Link>
      <Link
        variant="side"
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
        <HeadphonesIcon />
        Help &amp; Support
      </Link>

      <div className="group relative mt-7 overflow-hidden rounded-xl border border-primary/40 bg-[linear-gradient(160deg,color-mix(in_oklab,var(--primary)_38%,var(--card)),var(--card)_62%)] p-4 shadow-[0_10px_30px_-12px_color-mix(in_oklab,var(--primary)_70%,transparent),inset_0_1px_0_rgb(255_255_255/.14)]">
        <div className="relative flex items-start justify-between">
          <span className="flex size-10 items-center justify-center rounded-lg bg-[linear-gradient(145deg,var(--violet-light),var(--primary))] text-white shadow-[inset_0_1px_0_rgb(255_255_255/.35),0_6px_14px_-6px_rgb(0_0_0/.6)]">
            <ShieldCheck className="size-5" />
          </span>
          <Tag
            variant="highlight"
            className="rounded-full border border-success/40 bg-success/10 px-2 py-0.5 text-2xs"
          >
            50% off
          </Tag>
        </div>

        <Heading as="h4" variant="item" className="relative mt-4">
          Your code. Your rules.
        </Heading>
        <Paragraph variant="small" className="relative mt-1">
          Own the source and keep every cent your players wager.
        </Paragraph>

        <ul className="relative mt-4 flex flex-col gap-2">
          {['Full source ownership', 'No revenue share', 'Ship in days'].map(
            (item) => (
              <li
                key={item}
                className="flex items-center gap-2 text-sm font-medium text-foreground"
              >
                <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-success/20 text-success">
                  <Check className="size-3" strokeWidth={3} />
                </span>
                {item}
              </li>
            ),
          )}
        </ul>

        <Button
          size="sm"
          onClick={onRequestQuote}
          className="relative mt-4 w-full overflow-hidden shadow-[0_0_20px_-4px_var(--primary)]"
        >
          Get your games <ArrowRight />
        </Button>
      </div>

      <div className="side-bottom">
        <div className={sideLabel}>Trust</div>
        <Link
          variant="side"
          href={provablyFairPath('overview')}
          data-active={onProvablyFair}
          onClick={(e) => {
            e.preventDefault();
            navigateTo(provablyFairPath('overview'));
          }}
        >
          <ShieldHalf />
          Provably Fair
        </Link>
        <Paragraph variant="small" className="p-3">
          Built for operators.
          <br />
          Powered by GameZone.
        </Paragraph>
      </div>
    </aside>
  );
}
