import { GameParagraph, cn, formatMoney, formatMultiplier } from '../../core';
import { useCrashStore } from '../store/crashStore';

const AVATAR_BGS = [
  'bg-(--g-success)',
  'bg-(--g-violet)',
  'bg-(--g-info)',
  'bg-(--g-gold)',
  'bg-(--g-pink)',
  'bg-(--g-primary)',
];

function avatarFor(name: string): string {
  let h = 0;
  for (let i = 0; i < name.length; i += 1) {
    h = (h * 31 + name.charCodeAt(i)) >>> 0;
  }
  return AVATAR_BGS[h % AVATAR_BGS.length] ?? AVATAR_BGS[0]!;
}

/** Live players of the current round (the "Live Players" tab). */
export function PlayersList() {
  const players = useCrashStore((s) => s.fakePlayers);
  const status = useCrashStore((s) => s.status);

  const totalBets = players.reduce((acc, p) => acc + p.bet, 0);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-end gap-2 text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold tabular-nums">
        <span className="text-(--g-muted)">{players.length} in</span>
        <span className="text-(--g-success)">${formatMoney(totalBets)}</span>
      </div>

      {players.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
          <div className="h-2 w-24 overflow-hidden rounded-full bg-(--g-surface-3)">
            <div className="h-full w-1/3 animate-pulse rounded-full bg-(--g-accent)/60" />
          </div>
          <GameParagraph variant="caption">Waiting for next round…</GameParagraph>
        </div>
      ) : (
        <ul className="flex max-h-90 flex-col gap-1 overflow-y-auto">
          {players.map((p) => {
            const isCashed = p.status === 'cashed';
            const isLost = p.status === 'lost';
            return (
              <li
                key={p.id}
                className={cn(
                  'flex h-11 items-center justify-between gap-3 rounded-(--g-radius) px-3 transition-colors',
                  isCashed
                    ? 'bg-(--g-success)/10'
                    : isLost
                      ? 'bg-(--g-danger)/10 opacity-70'
                      : 'bg-(--g-surface-2)/70',
                )}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={cn(
                      'flex size-7 shrink-0 items-center justify-center rounded-full text-(length:--g-text-2xs) font-bold uppercase text-(--g-bg) ring-2',
                      isCashed
                        ? 'ring-(--g-success)'
                        : isLost
                          ? 'ring-(--g-danger)/50 grayscale'
                          : 'ring-(--g-border)',
                      avatarFor(p.name),
                    )}
                  >
                    {p.name.slice(0, 2)}
                  </span>
                  <span className="truncate text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))] font-semibold text-(--g-fg)/90">{p.name}</span>
                </div>
                <div className="flex items-center gap-3 text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] tabular-nums">
                  <span className="text-(--g-muted)">${formatMoney(p.bet)}</span>
                  {isCashed && p.cashedOutAt != null ? (
                    <span className="rounded-[6px] bg-(--g-success)/15 px-1.5 py-0.5 font-bold text-(--g-success)">
                      +${formatMoney(p.bet * p.cashedOutAt)}
                    </span>
                  ) : isLost ? (
                    <span className="rounded-[6px] bg-(--g-danger)/15 px-1.5 py-0.5 font-bold text-(--g-danger)">
                      bust
                    </span>
                  ) : status === 'running' ? (
                    <span className="text-(--g-fg)/60">→ {formatMultiplier(p.cashOutTarget)}</span>
                  ) : (
                    <span className="text-(--g-muted)">—</span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
