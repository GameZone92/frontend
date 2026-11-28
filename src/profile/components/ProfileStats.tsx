import {
  ChartColumn,
  CircleCheck,
  DollarSign,
  Gamepad2,
  Star,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';
import { useIsDemoSession } from '@games/core/platform';
import { formatMoney, formatMultiplier } from '@shared/utils/format';
import { useUnifiedStats } from '@shared/utils/unifiedHistory';
import { Card, Heading, Paragraph, Tag } from '@shared/components/ui';
import { cn } from '@shared/lib/cn';
import { SectionHeading } from '@/landing/components/SectionHeading';

interface StatTile {
  label: string;
  value: string;
  hint: string;
  tone: string;
  icon: LucideIcon;
}

export function ProfileStats() {
  // In demo mode the tiles count your demo rounds (like each game's Stats tab) instead of
  // sitting at zero; the heading says so.
  const isDemo = useIsDemoSession();
  const stats = useUnifiedStats({ includeDemo: true });

  const tiles: StatTile[] = [
    {
      label: 'Rounds played',
      value: stats.total.toLocaleString('en-US'),
      hint: `${stats.wins} wins · ${stats.losses} losses${stats.pushes ? ` · ${stats.pushes} push` : ''}`,
      tone: 'text-foreground',
      icon: TrendingUp,
    },
    {
      label: 'Win rate',
      value: stats.total > 0 ? `${stats.winRate}%` : '—',
      hint:
        stats.total > 0
          ? `Across ${stats.wins + stats.losses} decided rounds`
          : 'Play a round to start',
      tone: 'text-foreground',
      icon: CircleCheck,
    },
    {
      label: 'Net profit',
      value: `${stats.netProfit >= 0 ? '+' : '−'}$${formatMoney(Math.abs(stats.netProfit))}`,
      hint: `Wagered $${formatMoney(stats.totalWagered)}`,
      tone:
        stats.netProfit > 0
          ? 'text-success'
          : stats.netProfit < 0
            ? 'text-destructive'
            : 'text-muted-foreground',
      icon: DollarSign,
    },
    {
      label: 'Best multiplier',
      value:
        stats.biggestMultiplier > 0
          ? formatMultiplier(stats.biggestMultiplier)
          : '—',
      hint:
        stats.biggestWin > 0
          ? `Biggest win +$${formatMoney(stats.biggestWin)}`
          : 'No wins yet',
      tone: 'text-foreground',
      icon: Star,
    },
  ];

  return (
    <section className="section">
      <SectionHeading
        icon={ChartColumn}
        title="Your stats"
        meta={isDemo ? 'Demo rounds' : undefined}
      />
      <div className="grid grid-cols-1 gap-3 content-xs:grid-cols-2 content-sm:gap-5 content-xl:grid-cols-4">
        {tiles.map(({ label, value, hint, tone, icon: Icon }) => (
          <Card key={label} variant="surface" padded={false}>
            <div className="flex flex-col gap-4 p-5 content-sm:p-6">
              <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-violet-light">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="text-sm text-muted-foreground">{label}</span>
              </div>
              <div className="flex flex-col gap-1.5">
                <span
                  className={cn(
                    'text-2xl font-semibold leading-none tracking-normal tabular-nums wrap-anywhere [font-family:var(--font-heading)] content-sm:text-3xl content-xl:text-2xl content-2xl:text-3xl',
                    tone,
                  )}
                >
                  {value}
                </span>
                <Paragraph variant="caption">{hint}</Paragraph>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}

export function PerGameBreakdown() {
  const stats = useUnifiedStats();
  const rows = Object.entries(stats.perGame)
    .map(([gameId, v]) => ({ gameId, ...v }))
    .sort((a, b) => Math.abs(b.profit) - Math.abs(a.profit));

  const maxAbsProfit = rows.reduce(
    (m, r) => Math.max(m, Math.abs(r.profit)),
    0,
  );

  return (
    <Card
      variant="surface"
      title="By game"
      action={
        rows.length > 0 ? (
          <Tag variant="meta">
            {rows.length} {rows.length === 1 ? 'game' : 'games'}
          </Tag>
        ) : null
      }
      padded={false}
      className="h-full"
    >
      {rows.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 px-5 py-12 text-center">
          <span className="flex size-11 items-center justify-center rounded-lg bg-secondary text-violet-light">
            <Gamepad2 className="size-5" aria-hidden />
          </span>
          <Heading as="h3" variant="item">
            No games played yet
          </Heading>
          <Paragraph variant="small" className="max-w-xs">
            Pick a game from the catalogue and your profit by game will show up
            here.
          </Paragraph>
        </div>
      ) : (
        <ul className="flex flex-col gap-4 p-5 content-sm:p-7">
          {rows.map((r) => {
            const isWin = r.profit > 0;
            const isLoss = r.profit < 0;
            const fillPct =
              maxAbsProfit > 0
                ? Math.max(4, (Math.abs(r.profit) / maxAbsProfit) * 100)
                : 0;
            return (
              <li key={r.gameId} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="truncate font-medium text-foreground">
                    {r.gameName}
                  </span>
                  <span
                    className={cn(
                      'font-semibold tabular-nums',
                      isWin
                        ? 'text-success'
                        : isLoss
                          ? 'text-destructive'
                          : 'text-muted-foreground',
                    )}
                  >
                    {isWin ? '+' : isLoss ? '−' : '±'}$
                    {formatMoney(Math.abs(r.profit))}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                  <div
                    className={cn(
                      'h-full rounded-full transition-[width] duration-700',
                      isWin
                        ? 'bg-success'
                        : isLoss
                          ? 'bg-destructive'
                          : 'bg-muted-foreground',
                    )}
                    style={{ width: `${fillPct}%` }}
                  />
                </div>
                <Paragraph variant="caption">
                  {r.played} {r.played === 1 ? 'round' : 'rounds'}
                </Paragraph>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
