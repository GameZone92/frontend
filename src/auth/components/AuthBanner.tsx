import { Gamepad2, ShieldCheck, Wallet } from 'lucide-react';
import { Heading, Paragraph, headingVariants } from '@shared/components/ui';
import { cn } from '@shared/lib/cn';
import bannerArt from '../../assets/banners/auth-banner-sm.png';

interface AuthBannerProps {
  gameCount: number;
  className?: string;
}

/**
 * The banner art keeps its game cards on the right ~40% of a dark 3:1 canvas.
 * Both layouts below crop toward that region rather than showing the empty
 * left half.
 */

/** Phones and tablets: a short strip above the form. */
export function AuthBannerStrip({ gameCount, className }: AuthBannerProps) {
  return (
    <figure
      className={cn(
        'relative m-0 aspect-[5/2] overflow-hidden rounded-xl border border-border bg-card sm:aspect-[3/1]',
        className,
      )}
    >
      <img
        src={bannerArt}
        alt=""
        width={1536}
        height={512}
        className="absolute inset-0 h-full w-full object-cover object-right"
      />
      <figcaption className="relative flex h-full max-w-[44%] flex-col justify-center gap-1 p-4 sm:max-w-[48%] sm:p-6">
        <p className={cn(headingVariants({ variant: 'item' }), 'sm:text-lg')}>
          {gameCount} original games
        </p>
        <Paragraph variant="caption">Provably fair, every round.</Paragraph>
      </figcaption>
    </figure>
  );
}

const HIGHLIGHTS = [
  { icon: Gamepad2, label: (n: number) => `${n} original games, one account` },
  { icon: Wallet, label: () => 'One balance across every game' },
  { icon: ShieldCheck, label: () => 'Every result provably fair' },
];

/** Desktop: the full-height panel beside the form. */
export function AuthBannerPanel({ gameCount, className }: AuthBannerProps) {
  return (
    <aside
      className={cn(
        'surface-sheen relative flex flex-col overflow-hidden rounded-(--radius-banner) border border-border bg-card',
        className,
      )}
    >
      <div aria-hidden className="relative min-h-0 flex-1">
        <span className="pointer-events-none absolute left-1/2 top-1/2 size-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-(--primary-translucent) blur-3xl" />
        {/* Scaled so the cards fill the panel; the mask fades the dark canvas into it. */}
        <img
          src={bannerArt}
          alt=""
          width={1536}
          height={512}
          className="absolute left-1/2 top-1/2 w-[250%] max-w-none -translate-x-[70%] -translate-y-1/2 [mask-image:radial-gradient(ellipse_24%_58%_at_70%_50%,#000_55%,transparent_100%)]"
        />
      </div>

      <div className="relative flex flex-col gap-6 p-8 xl:p-10">
        <div className="flex flex-col gap-3">
          <Heading as="h2" variant="banner">
            Your games, one wallet.
          </Heading>
          <Paragraph variant="body" className="max-w-md">
            Sign in once and play every GameZone original with the same
            balance, and check any round's result yourself.
          </Paragraph>
        </div>
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {HIGHLIGHTS.map(({ icon: Icon, label }) => (
            <li
              key={label(gameCount)}
              className="flex items-center gap-3 text-sm text-foreground"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-secondary text-(--violet-light)">
                <Icon className="size-4" />
              </span>
              {label(gameCount)}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
