import { memo, useEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';

import { usePendingRoundIds } from '../fair/activeRounds';
import { cn } from '../lib/cn';
import { GameButton } from '../ui/GameButton';
import { GameParagraph } from '../ui/GameParagraph';
import { ChevronLeftIcon, ChevronRightIcon } from '../ui/icons';

export interface HistoryColumn<T> {
  key: string;
  header: ReactNode;
  /** Overrides the default alignment: first column left, last right, the rest centred. */
  align?: 'left' | 'right' | 'center';
  render: (row: T) => ReactNode;
  /** Hide on small screens. */
  hideOnMobile?: boolean;
}

export interface HistoryPage<T> {
  items: T[];
  totalPages: number;
}

interface BaseProps<T> {
  columns: ReadonlyArray<HistoryColumn<T>>;
  getKey: (row: T) => string;
  emptyText?: ReactNode;
  className?: string;
}

interface LocalProps<T> extends BaseProps<T> {
  /** All rounds, newest first; paged client-side. */
  rows: ReadonlyArray<T>;
  pageSize?: number;
  fetchPage?: never;
  refreshKey?: never;
}

interface RemoteProps<T> extends BaseProps<T> {
  rows?: never;
  pageSize?: never;
  /** Loads one page (0-based) from the server. */
  fetchPage: (pageIndex: number) => Promise<HistoryPage<T> | null>;
  /** Changing this reloads the current page (e.g. id of the newest round). */
  refreshKey?: unknown;
}

export type RoundHistoryPanelProps<T> = LocalProps<T> | RemoteProps<T>;

const ALIGN = { left: 'text-left', right: 'text-right', center: 'text-center' } as const;

/** Latest-bets layout: the first column hugs the left, the last the right, the rest centre. */
function alignOf(align: HistoryColumn<unknown>['align'], index: number, count: number) {
  return ALIGN[align ?? (index === 0 ? 'left' : index === count - 1 ? 'right' : 'center')];
}

/**
 * One round's row. Memoized: while its round and the columns stay the same it is not
 * rendered again (the table re-renders as a round starts and settles). The stripes come
 * from CSS, so a new round on top does not re-render every row below it.
 */
const HistoryRow = memo(function HistoryRow<T>({
  row,
  columns,
}: {
  row: T;
  columns: ReadonlyArray<HistoryColumn<T>>;
}) {
  return (
    // The spacer row is the first child, so the second round in the list is the first odd row.
    <tr className="odd:bg-(--g-surface-2)">
      {columns.map((c, ci) => (
        <td
          key={c.key}
          className={cn(
            'h-12 whitespace-nowrap px-4 font-medium tabular-nums text-(--g-fg) text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))]',
            alignOf(c.align, ci, columns.length),
            ci === 0 && 'rounded-l-(--g-radius)',
            ci === columns.length - 1 && 'rounded-r-(--g-radius)',
            c.hideOnMobile && 'hidden frame-sm:table-cell',
          )}
        >
          {c.render(row)}
        </td>
      ))}
    </tr>
  );
}) as <T>(props: { row: T; columns: ReadonlyArray<HistoryColumn<T>> }) => ReactElement;

/** Paginated round-history table (the "My Bets" tab under the frame). */
export function RoundHistoryPanel<T>(props: RoundHistoryPanelProps<T>) {
  const { columns, getKey, emptyText = 'No rounds yet.', className } = props;
  const [page, setPage] = useState(0);
  const [remote, setRemote] = useState<HistoryPage<T> | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchPage = props.fetchPage;
  const refreshKey = props.refreshKey;

  const getKeyRef = useRef(getKey);
  getKeyRef.current = getKey;

  const fetchPageRef = useRef(fetchPage);
  fetchPageRef.current = fetchPage;

  const lastProcessedKeyRef = useRef<unknown>(refreshKey);
  const activeRequestIdRef = useRef(0);

  const loadPage = (targetPage: number) => {
    const fetchFn = fetchPageRef.current;
    if (!fetchFn) return;

    const requestId = ++activeRequestIdRef.current;
    setLoading(true);

    fetchFn(targetPage)
      .then((res) => {
        if (activeRequestIdRef.current !== requestId) return;
        if (res) {
          setRemote(res);
          if (res.items && res.items.length > 0) {
            lastProcessedKeyRef.current = getKeyRef.current(res.items[0]);
          }
        }
      })
      .catch((err) => console.error('Failed to fetch round history:', err))
      .finally(() => {
        if (activeRequestIdRef.current === requestId) {
          setLoading(false);
        }
      });
  };

  // 1. Fetch whenever page changes (Pagination) or fetchPage prop is provided
  useEffect(() => {
    if (!fetchPage) return;
    loadPage(page);
  }, [page, fetchPage]);

  // 2. Fetch whenever a genuinely new round completes
  useEffect(() => {
    if (!fetchPage) return;
    if (refreshKey === undefined || refreshKey === null) return;

    // Skip if refreshKey matches what we already fetched or processed
    if (refreshKey === lastProcessedKeyRef.current) {
      return;
    }

    lastProcessedKeyRef.current = refreshKey;

    if (page !== 0) {
      setPage(0);
    } else {
      loadPage(0);
    }
  }, [refreshKey, fetchPage]);

  // Rounds still in progress (e.g. an open mines game, a roll still animating)
  // never show up here: a transaction is listed only once its round has settled.
  const pending = usePendingRoundIds();
  const settled = (list: ReadonlyArray<T>) =>
    pending.size === 0 ? list : list.filter((row) => !pending.has(getKey(row)));

  let items: ReadonlyArray<T>;
  let totalPages: number;
  if (props.rows) {
    const size = props.pageSize ?? 8;
    const rows = settled(props.rows);
    totalPages = Math.max(1, Math.ceil(rows.length / size));
    const safePage = Math.min(page, totalPages - 1);
    items = rows.slice(safePage * size, safePage * size + size);
  } else {
    items = remote?.items ?? [];
    totalPages = Math.max(1, remote?.totalPages ?? 1);
  }
  const current = Math.min(page, totalPages - 1);

  if (items.length === 0 && !loading) {
    return (
      <GameParagraph variant="caption" className={cn('py-10 text-center', className)}>
        {emptyText}
      </GameParagraph>
    );
  }

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div className="relative overflow-x-auto [&::-webkit-scrollbar]:bg-transparent">
        {loading ? (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-(--g-surface)/50">
            <span className="size-7 animate-spin rounded-full border-2 border-(--g-primary)/25 border-t-(--g-primary)" />
          </div>
        ) : null}
        <table className="w-full min-w-[560px] border-separate border-spacing-0 font-(family-name:--g-font-body) text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))]">
          <thead className='bg-(--g-bg)'>
            <tr>
              {columns.map((c, ci) => (
                <th
                  key={c.key}
                  scope="col"
                  className={cn(
                    'h-10 whitespace-nowrap px-4 text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold text-(--g-muted)',
                    alignOf(c.align, ci, columns.length),
                    ci === 0 && 'rounded-l-(--g-radius)',
                    ci === columns.length - 1 && 'rounded-r-(--g-radius)',
                    c.hideOnMobile && 'hidden frame-sm:table-cell',
                  )}
                >
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* Gap between the header and the first row */}
            <tr aria-hidden="true">
              <td colSpan={columns.length} className="h-2 p-0" />
            </tr>
            {items.map((row) => (
              <HistoryRow key={getKey(row)} row={row} columns={columns} />
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 ? (
        <div className="flex items-center justify-between gap-3">
          <span className="text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold tabular-nums text-(--g-muted)">
            Page <span className="text-(--g-fg)">{current + 1}</span> / {totalPages}
          </span>
          <div className="flex items-center gap-1.5">
            <GameButton
              variant="outline"
              size="icon-sm"
              aria-label="Previous page"
              disabled={current === 0 || loading}
              onClick={() => setPage(Math.max(0, current - 1))}
            >
              <ChevronLeftIcon />
            </GameButton>
            <GameButton
              variant="outline"
              size="icon-sm"
              aria-label="Next page"
              disabled={current >= totalPages - 1 || loading}
              onClick={() => setPage(Math.min(totalPages - 1, current + 1))}
            >
              <ChevronRightIcon />
            </GameButton>
          </div>
        </div>
      ) : null}
    </div>
  );
}
