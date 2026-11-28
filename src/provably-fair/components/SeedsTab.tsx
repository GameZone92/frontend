import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, History, KeyRound, RefreshCw } from 'lucide-react';
import {
  Button,
  Card,
  CopyButton,
  Input,
  Table,
  type TableColumn,
} from '@shared/components/ui';
import { SectionHeading } from '@/landing/components/SectionHeading';
import { cn } from '@shared/lib/cn';
import { navigateTo } from '@shared/utils/navigation';
import { useSeedStore, type SeedPair } from '../store/seedStore';
import { ProvablyFairAPI } from '../services/provablyFairApi';

const PAGE_SIZE = 10;

/** Page indexes to show: first, last and the current page's neighbours; null marks a gap. */
function pageWindow(pageIndex: number, totalPages: number): (number | null)[] {
  const out: (number | null)[] = [];
  for (let i = 0; i < totalPages; i++) {
    if (i === 0 || i === totalPages - 1 || Math.abs(i - pageIndex) <= 1) {
      out.push(i);
    } else if (out[out.length - 1] !== null) {
      out.push(null);
    }
  }
  return out;
}

function getGameParamFromSource(source?: string): string {
  if (!source) return 'dice';
  const s = source.toLowerCase();
  if (s.includes('color')) return 'color-dice';
  if (s.includes('dice') && !s.includes('hash')) return 'dice';
  if (s.includes('hash')) return 'hashdice';
  if (s.includes('mine')) return 'mines';
  if (s.includes('limbo')) return 'limbo';
  if (s.includes('dart')) return 'dart';
  if (s.includes('wheel') || s.includes('spin')) return 'wheel';
  if (s.includes('tower')) return 'tower';
  if (s.includes('keno')) return 'keno';
  if (s.includes('poker')) return 'videopoker';
  if (s.includes('scratch')) return 'scratch';
  if (s.includes('plinko')) return 'plinko';
  if (s.includes('crash')) return 'crash';
  if (s.includes('blackjack')) return 'blackjack';
  if (s.includes('baccarat')) return 'baccarat';
  if (s.includes('hilo')) return 'hilo';
  if (s.includes('coinflip')) return 'coinflip';
  if (s.includes('double')) return 'double';
  return 'dice';
}

function formatSourceLabel(source?: string): string {
  if (!source) return 'Fairness Page';
  const s = source.trim();
  const lower = s.toLowerCase().replace(/[-_]/g, '');
  if (lower === 'hashdice') return 'Hash Dice';
  if (lower === 'videopoker') return 'Video Poker';
  if (lower === 'coinflip' || lower === 'coin') return 'Coinflip';
  if (lower === 'fairnesspage' || lower === 'fairness') return 'Fairness Page';
  if (lower === 'plinko') return 'Plinko';
  if (lower === 'dice') return 'Dice';
  if (lower === 'limbo') return 'Limbo';
  if (lower === 'dart') return 'Dart';
  if (lower === 'mines') return 'Mines';
  if (lower === 'wheel') return 'Wheel';
  if (lower === 'tower') return 'Tower';
  if (lower === 'keno') return 'Keno';
  if (lower === 'scratch') return 'Scratch';
  if (lower === 'double') return 'Double';
  if (lower === 'blackjack') return 'Blackjack';
  if (lower === 'baccarat') return 'Baccarat';
  if (lower === 'hilo') return 'Hilo';
  if (lower === 'crash') return 'Crash';
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const COLUMNS: TableColumn<SeedPair>[] = [
  {
    key: 'client',
    header: 'Client seed',
    className: 'break-all',
    render: (p) => p.clientSeed,
  },
  {
    key: 'server',
    header: 'Server seed',
    className: 'break-all',
    render: (p) => p.serverSeed,
  },
  { key: 'nonce', header: 'Current nonce', render: (p) => p.nonce },
  {
    key: 'source',
    header: 'Source',
    className: 'whitespace-nowrap',
    render: (p) => {
      const src = p.source || 'Fairness Page';
      const label = formatSourceLabel(src);
      const isFairness =
        src.toLowerCase().includes('fairness') ||
        src.toLowerCase().includes('manual') ||
        src.toLowerCase().includes('page');
      return (
        <span
          className={cn(
            'inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold',
            isFairness
              ? 'bg-purple-500/15 text-purple-300 border border-purple-500/30'
              : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
          )}
        >
          {label}
        </span>
      );
    },
  },
  {
    key: 'date',
    header: 'Rotation date',
    className: 'whitespace-nowrap',
    render: (p) => new Date(p.rotatedAt).toLocaleDateString(),
  },
  {
    key: 'actions',
    header: 'Action',
    className: 'whitespace-nowrap text-right',
    render: (p) => {
      const nonceVal = Number(p.nonce ?? 0);
      if (nonceVal === 0) {
        return (
          <span
            title="No rounds played with this seed pair"
            className="inline-flex items-center justify-center px-3 py-1 text-xs font-medium text-white/30 select-none cursor-default"
          >
            —
          </span>
        );
      }

      const game = getGameParamFromSource(p.source);
      const verifyUrl = `/provably-fair/verify?game=${encodeURIComponent(
        game
      )}&serverSeed=${encodeURIComponent(
        p.serverSeed
      )}&serverSeedHash=${encodeURIComponent(
        p.hashedServerSeed
      )}&clientSeed=${encodeURIComponent(p.clientSeed)}&nonce=${encodeURIComponent(
        nonceVal
      )}`;

      return (
        <a
          href={verifyUrl}
          onClick={(e) => {
            if (!e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
              e.preventDefault();
              navigateTo(verifyUrl);
            }
          }}
          className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2.5 py-1 text-xs font-semibold text-white/90 hover:bg-emerald-500/20 hover:text-emerald-400 transition-colors"
        >
          Verify
        </a>
      );
    },
  },
];

function ActivePair() {
  const { clientSeed, hashedServerSeed, nonce, rotate } = useSeedStore();
  const [newClientSeed, setNewClientSeed] = useState('');
  const [rotating, setRotating] = useState(false);

  const onRotate = async () => {
    setRotating(true);
    try {
      await rotate({
        clientSeed: newClientSeed,
        source: 'Fairness Page',
      });
      setNewClientSeed('');
    } finally {
      setRotating(false);
    }
  };

  return (
    <Card
      variant="surface"
      padded={false}
      title="Active seed pair"
      className="h-fit"
    >
      <form
        className="flex flex-col gap-4 p-5 content-sm:p-7"
        onSubmit={(e) => {
          e.preventDefault();
          void onRotate();
        }}
      >
        <Input
          variant="field"
          label="Active client seed"
          readOnly
          value={clientSeed}
          suffix={<CopyButton value={clientSeed} />}
        />
        <Input
          variant="field"
          label="Active server seed (hashed)"
          readOnly
          value={hashedServerSeed}
          suffix={<CopyButton value={hashedServerSeed} />}
        />
        <Input variant="field" label="Nonce" readOnly value={String(nonce)} />
        <Input
          variant="field"
          label="New client seed"
          placeholder="Leave empty for a random seed"
          value={newClientSeed}
          onChange={(e) => setNewClientSeed(e.target.value)}
          autoComplete="off"
          spellCheck={false}
        />
        <Button type="submit" disabled={rotating || !hashedServerSeed}>
          <RefreshCw /> Rotate seed pair
        </Button>
      </form>
    </Card>
  );
}

function UnhashServerSeed() {
  const history = useSeedStore((s) => s.history);
  const activeHash = useSeedStore((s) => s.hashedServerSeed);
  const [hashed, setHashed] = useState('');
  const [serverSeed, setServerSeed] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const unhash = async () => {
    const wanted = hashed.trim().toLowerCase();
    if (!wanted) return;

    if (activeHash && wanted === activeHash.toLowerCase()) {
      setServerSeed('');
      setError('This seed is still active. Rotate your seed pair to reveal it.');
      return;
    }

    const match = history.find((p) => (p.hashedServerSeed || '').toLowerCase() === wanted);
    if (match) {
      setServerSeed(match.serverSeed);
      setError('');
      return;
    }

    setLoading(true);
    try {
      const revealed = await ProvablyFairAPI.getSeedByHash(wanted);
      if (revealed) {
        setServerSeed(revealed);
        setError('');
        return;
      }
    } catch {
      // Non-blocking fallback
    } finally {
      setLoading(false);
    }

    setServerSeed('');
    setError('No rotated server seed matches this hash.');
  };

  return (
    <Card
      variant="surface"
      padded={false}
      title="Unhash server seed"
      className="h-fit"
    >
      <form
        className="flex flex-col gap-4 p-5 content-sm:p-7"
        onSubmit={(e) => {
          e.preventDefault();
          void unhash();
        }}
      >
        <Input
          variant="field"
          label="Server seed (hashed)"
          placeholder="Enter value"
          value={hashed}
          onChange={(e) => setHashed(e.target.value)}
          error={error}
          autoComplete="off"
          spellCheck={false}
        />
        <Button type="submit" disabled={!hashed.trim() || loading}>
          <KeyRound /> {loading ? 'Unhashing...' : 'Unhash'}
        </Button>
        <Input
          variant="field"
          label="Server seed"
          placeholder="Will be displayed after the server seed is unhashed"
          readOnly
          value={serverSeed}
          suffix={<CopyButton value={serverSeed} />}
        />
      </form>
    </Card>
  );
}

function PreviousPairs() {
  const fetchHistoryPage = useSeedStore((s) => s.fetchHistoryPage);
  const historyVersion = useSeedStore((s) => s.historyVersion);
  const [page, setPage] = useState(1);
  const [pairs, setPairs] = useState<SeedPair[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  // If a rotation happens, reset to the first page to show the newly rotated pair
  useEffect(() => {
    if (historyVersion > 0) {
      setPage(1);
    }
  }, [historyVersion]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    fetchHistoryPage(page, PAGE_SIZE)
      .then((res) => {
        if (!cancelled && res) {
          setPairs(res.pairs);
          setTotalPages(res.totalPages);
          setTotal(res.total);
        }
      })
      .catch((err) => {
        console.error('Failed to fetch seed pairs history:', err);
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [page, historyVersion, fetchHistoryPage]);

  return (
    <div className="flex flex-col gap-4">
      <div className="relative overflow-hidden rounded-xl">
        {loading ? (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-card/60 backdrop-blur-[1px]">
            <span className="size-7 animate-spin rounded-full border-2 border-primary/25 border-t-primary" />
          </div>
        ) : null}
        <Table
          className="surface-sheen rounded-xl bg-card"
          columns={COLUMNS}
          rows={pairs}
          getRowKey={(p) => p.id}
          empty={
            loading
              ? 'Loading rotated seed pairs...'
              : 'No rotated seed pairs yet. Rotate your seed pair to reveal the previous server seed.'
          }
        />
      </div>

      {totalPages > 1 ? (
        <nav
          aria-label="Previous seed pairs pages"
          className="flex flex-col items-center justify-between gap-3 content-sm:flex-row pt-1"
        >
          <span className="text-xs font-semibold tabular-nums text-muted-foreground">
            Page <span className="text-foreground">{page}</span> of {totalPages}
            {total > 0 && (
              <span className="ml-1 text-muted-foreground/75">
                ({total} total)
              </span>
            )}
          </span>
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1 || loading}
              aria-label="Previous page"
            >
              <ChevronLeft className="size-4" />
              <span className="content-max-sm:hidden">Previous</span>
            </Button>
            {pageWindow(page - 1, totalPages).map((idx, i) =>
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
                  variant={page === idx + 1 ? 'toggle' : 'secondary'}
                  size="sm"
                  aria-current={page === idx + 1 ? 'page' : undefined}
                  onClick={() => setPage(idx + 1)}
                  disabled={loading}
                  className="min-w-8 px-2 tabular-nums"
                >
                  {idx + 1}
                </Button>
              ),
            )}
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages || loading}
              aria-label="Next page"
            >
              <span className="content-max-sm:hidden">Next</span>
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </nav>
      ) : null}
    </div>
  );
}

export function SeedsTab() {
  const ensureActivePair = useSeedStore((s) => s.ensureActivePair);
  const total = useSeedStore((s) => s.historyTotal);

  useEffect(() => {
    void ensureActivePair();
  }, [ensureActivePair]);

  return (
    <>
      <section className="section">
        <SectionHeading icon={KeyRound} title="Your seeds" />
        <div className="grid gap-5 content-md:grid-cols-2">
          <ActivePair />
          <UnhashServerSeed />
        </div>
      </section>
      <section className="section">
        <SectionHeading
          icon={History}
          title="Previous pairs"
          meta={`${total} rotated`}
        />
        <PreviousPairs />
      </section>
    </>
  );
}
