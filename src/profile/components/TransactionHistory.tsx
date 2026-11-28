import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, History } from 'lucide-react';
import {
  Button,
  Card,
  Heading,
  Paragraph,
  Table,
  Toggle,
  type TableColumn,
} from '@shared/components/ui';
import { cn } from '@shared/lib/cn';
import { games } from '@games/installedGames';
import type { GameAccent } from '@games/types';
import {
  formatMoney,
  formatMultiplier,
} from '@shared/utils/format';
import { ShieldCheck } from 'lucide-react';
import {
  useUnifiedHistory,
  type UnifiedRound,
} from '@shared/utils/unifiedHistory';
import { VerifyRoundModal } from '@/provably-fair/components/VerifyRoundModal';
import { SectionHeading } from '@/landing/components/SectionHeading';

const PAGE_SIZE = 15;

const ACCENT_DOT: Record<GameAccent, string> = {
  green: 'bg-accent-green',
  cyan: 'bg-accent-cyan',
  gold: 'bg-accent-gold',
  pink: 'bg-accent-pink',
  purple: 'bg-accent-purple',
  red: 'bg-accent-red',
  blue: 'bg-accent-blue',
  yellow: 'bg-accent-yellow',
};

const OUTCOME_LABEL: Record<UnifiedRound['outcome'], string> = {
  win: 'Win',
  loss: 'Loss',
  push: 'Push',
};

function outcomeTone(r: UnifiedRound): string {
  if (r.outcome === 'push') return 'bg-secondary text-muted-foreground';
  if (r.outcome === 'loss' || r.multiplier === 0)
    return 'bg-destructive/10 text-destructive';
  return 'bg-success/10 text-success';
}

function multTone(m: number, outcome?: string): string {
  if (outcome === 'push') return 'text-muted-foreground';
  if (outcome === 'loss' || m === 0) return 'text-destructive';
  if (m > 0 && m < 1.5) return 'text-gold';
  if (m >= 1.5 && m < 2) return 'text-foreground';
  return 'text-success';
}

function netOf(r: UnifiedRound): number {
  return r.payout - r.bet;
}

function netTone(net: number): string {
  return net > 0
    ? 'text-success'
    : net < 0
      ? 'text-destructive'
      : 'text-muted-foreground';
}

function netText(net: number): string {
  return `${net > 0 ? '+' : net < 0 ? '−' : '±'}$${formatMoney(Math.abs(net))}`;
}

/** Page indexes to show: first, last and the current page's neighbours; null marks a gap. */
function pageWindow(page: number, totalPages: number): (number | null)[] {
  const out: (number | null)[] = [];
  for (let i = 0; i < totalPages; i++) {
    if (i === 0 || i === totalPages - 1 || Math.abs(i - page) <= 1) {
      out.push(i);
    } else if (out[out.length - 1] !== null) {
      out.push(null);
    }
  }
  return out;
}

function OutcomeBadge({ round }: { round: UnifiedRound }) {
  return (
    <span
      className={cn(
        'shrink-0 rounded-md px-1.5 py-0.5 text-xs font-medium',
        outcomeTone(round),
      )}
    >
      {OUTCOME_LABEL[round.outcome]}
    </span>
  );
}

export function TransactionHistory() {
  const history = useUnifiedHistory();
  const [filterGame, setFilterGame] = useState<string>('all');
  const [winsOnly, setWinsOnly] = useState(false);
  const [page, setPage] = useState(0);

  const [selectedVerifyRound, setSelectedVerifyRound] = useState<UnifiedRound | null>(null);

  const columns = useMemo<TableColumn<UnifiedRound>[]>(
    () => [
      {
        key: 'game',
        header: 'Game',
        align: 'left',
        render: (r) => (
          <span className="flex items-center gap-2">
            <span className="truncate">{r.gameName}</span>
            <OutcomeBadge round={r} />
          </span>
        ),
      },
      {
        key: 'mult',
        header: 'Multiplier',
        align: 'center',
        className: 'tabular-nums',
        render: (r) => (
          <span className={multTone(r.multiplier, r.outcome)}>
            {formatMultiplier(r.multiplier)}
          </span>
        ),
      },
      {
        key: 'bet',
        header: 'Bet',
        align: 'center',
        className: 'font-normal tabular-nums',
        render: (r) => `$${formatMoney(r.bet)}`,
      },
      {
        key: 'payout',
        header: 'Payout',
        align: 'center',
        className: 'font-normal tabular-nums',
        render: (r) => `$${formatMoney(r.payout)}`,
      },
      {
        key: 'net',
        header: 'Net',
        align: 'center',
        className: 'whitespace-nowrap tabular-nums',
        render: (r) => {
          const net = netOf(r);
          return <span className={netTone(net)}>{netText(net)}</span>;
        },
      },
      {
        key: 'verify',
        header: 'Fairness',
        align: 'right',
        render: (r) => (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setSelectedVerifyRound(r)}
            title="Verify Fairness"
            className="h-7 gap-1 px-2 text-xs font-medium text-success hover:bg-success/10 hover:text-success"
          >
            <ShieldCheck className="size-3.5" />
            <span>Verify</span>
          </Button>
        ),
      },
    ],
    [],
  );

  const playedGameIds = useMemo(() => {
    const set = new Set<string>();
    for (const r of history) set.add(r.gameId);
    return Array.from(set);
  }, [history]);

  const filtered = useMemo(() => {
    return history.filter((r) => {
      if (filterGame !== 'all' && r.gameId !== filterGame) return false;
      if (winsOnly && r.outcome !== 'win') return false;
      return true;
    });
  }, [history, filterGame, winsOnly]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

  const [prevTotalPages, setPrevTotalPages] = useState(totalPages);
  if (prevTotalPages !== totalPages) {
    setPrevTotalPages(totalPages);
    if (page > totalPages - 1) setPage(Math.max(0, totalPages - 1));
  }

  const slice = useMemo(() => {
    const start = page * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  const emptyFiltered = 'No rounds match these filters.';

  return (
    <section className="section">
      <SectionHeading
        icon={History}
        title="Round history"
        meta={`${filtered.length} ${filtered.length === 1 ? 'round' : 'rounds'}`}
      />

      {history.length === 0 ? (
        <Card variant="surface" padded={false}>
          <div className="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
            <span className="mb-1 flex size-11 items-center justify-center rounded-lg bg-secondary text-violet-light">
              <History className="size-5" aria-hidden />
            </span>
            <Heading as="h3" variant="item">
              No rounds yet
            </Heading>
            <Paragraph variant="small" className="max-w-xs">
              Pick a game from the catalogue, place a bet, and the round will
              show up here.
            </Paragraph>
          </div>
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          <Card variant="surface" padded={false}>
            <div className="flex flex-col gap-4 p-4 content-sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-foreground">
                  Filter by game
                </span>
                <Toggle
                  checked={winsOnly}
                  onCheckedChange={setWinsOnly}
                  label="Wins only"
                  labelFirst
                  aria-label="Show only winning rounds"
                  className="text-sm text-muted-foreground"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <FilterChip
                  active={filterGame === 'all'}
                  onClick={() => setFilterGame('all')}
                  label="All games"
                  count={history.length}
                />
                {playedGameIds.map((gid) => {
                  const g = games.find((x) => x.id === gid);
                  if (!g) return null;
                  const count = history.filter((r) => r.gameId === gid).length;
                  return (
                    <FilterChip
                      key={gid}
                      active={filterGame === gid}
                      onClick={() => setFilterGame(gid)}
                      label={g.name}
                      count={count}
                      accent={g.accent}
                    />
                  );
                })}
              </div>
            </div>
          </Card>

          <Card variant="surface" padded={false}>
            <Table
              className="rounded-none border-0"
              columns={columns}
              rows={slice}
              getRowKey={(r) => r.id}
              empty={emptyFiltered}
            />
          </Card>

          {totalPages > 1 ? (
            <nav
              aria-label="Round history pages"
              className="flex flex-col items-center justify-between gap-3 content-sm:flex-row"
            >
              <Paragraph variant="small" className="tabular-nums">
                Page{' '}
                <span className="font-semibold text-foreground">
                  {page + 1}
                </span>{' '}
                of {totalPages}
              </Paragraph>
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  disabled={page === 0}
                  aria-label="Previous page"
                >
                  <ChevronLeft />
                  <span className="content-max-sm:hidden">Previous</span>
                </Button>
                {pageWindow(page, totalPages).map((idx, i) =>
                  idx === null ? (
                    <span
                      key={`gap-${i}`}
                      aria-hidden
                      className="px-1 text-sm text-muted-foreground"
                    >
                      …
                    </span>
                  ) : (
                    <Button
                      key={idx}
                      type="button"
                      variant="toggle"
                      size="sm"
                      aria-current={page === idx ? 'page' : undefined}
                      onClick={() => setPage(idx)}
                      className="min-w-9 px-2 tabular-nums"
                    >
                      {idx + 1}
                    </Button>
                  ),
                )}
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setPage((p) => Math.min(totalPages - 1, p + 1))
                  }
                  disabled={page >= totalPages - 1}
                  aria-label="Next page"
                >
                  <span className="content-max-sm:hidden">Next</span>
                  <ChevronRight />
                </Button>
              </div>
            </nav>
          ) : null}
        </div>
      )}
      {selectedVerifyRound && (
        <VerifyRoundModal
          round={selectedVerifyRound}
          onClose={() => setSelectedVerifyRound(null)}
        />
      )}
    </section>
  );
}

function FilterChip({
  active,
  onClick,
  label,
  count,
  accent,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  count: number;
  accent?: GameAccent;
}) {
  return (
    <Button
      type="button"
      variant="toggle"
      size="sm"
      aria-pressed={active}
      onClick={onClick}
    >
      {accent ? (
        <span
          aria-hidden
          className={cn('size-2 shrink-0 rounded-full', ACCENT_DOT[accent])}
        />
      ) : null}
      <span>{label}</span>
      <span className="tabular-nums opacity-70">{count}</span>
    </Button>
  );
}
