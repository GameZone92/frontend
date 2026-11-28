import { useState } from 'react';
import { useAuthStore, useCurrentUser } from '@shared/store/authStore';
import { Button } from './ui/Button';
import { Modal } from './ui/Modal';
import { formatMoney } from '@shared/utils/format';
import { navigateTo } from '@shared/utils/navigation';
import { authPath, currentPath } from '@/auth/routes';
import { Paragraph } from './ui';

const initialsFor = (name: string) => {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return (parts[0]?.[0] ?? '?').toUpperCase();
  return (
    (parts[0]?.[0] ?? '') + (parts[parts.length - 1]?.[0] ?? '')
  ).toUpperCase();
};

export function Wallet() {
  const user = useCurrentUser();
  // The account section always shows and tops up the real balance, even in demo mode.
  const realBalance = user?.balance ?? 0;
  const topUpReal = useAuthStore((s) => s.creditWallet);
  const logout = useAuthStore((s) => s.logout);

  const [walletOpen, setWalletOpen] = useState(false);

  return (
    <>
      {/* {demoEnabled && <div className="flex h-11 shrink-0 items-center gap-2 rounded-lg bg-secondary px-2.5 sm:px-4">
        <WalletIcon />
        <div className="flex-col items-start leading-tight flex gap-0.5">
          <span className="text-2xs font-semibold uppercase tracking-[0.06em] text-success leading-[1]">
            {demoEnabled && (
              <>
                <span>Demo</span>&nbsp;
              </>
            )}
          </span>
          <span className="font-mono text-sm font-bold text-foreground leading-[1]">
            ${formatMoney(demoEnabled ? demoBalance : balance)}
          </span>
        </div>
        {demoEnabled && (
          <Button
            type="button"
            variant="secondary"
            size="icon-sm"
            onClick={resetDemo}
            aria-label="Reset demo balance"
            title="Reset demo balance"
            className="ml-1 rounded-lg inline-flex"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-3.5 w-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 12a9 9 0 1 0 3.6-7.2" />
              <path d="M3 4v6h6" />
            </svg>
          </Button>
        )}
        {!demoEnabled && (
          <Button
            type="button"
            variant="secondary"
            size="icon-sm"
            onClick={resetDemo}
            aria-label="Reset demo balance"
            title="Reset demo balance"
            className="ml-1 rounded-lg inline-flex"
          >
            <Plus />
          </Button>
        )}
      </div>} */}
      {!user ? (
        <>
          <Button
            type="button"
            onClick={() => navigateTo(authPath('login', currentPath()))}
            aria-label="Sign in"
            className="h-11 px-4"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
              <path d="M10 17l5-5-5-5" />
              <path d="M15 12H3" />
            </svg>
            <span className="wallet-signin-label">Sign In</span>
          </Button>
        </>
      ) : (
        <>
          <Button
            type="button"
            variant="secondary"
            size="none"
            onClick={() => setWalletOpen(true)}
            className="group h-11 px-2 pr-3"
          >
            <span className="wallet-initials flex h-8 w-8 items-center justify-center rounded-md bg-primary text-xs font-bold text-foreground">
              {initialsFor(user.name)}
            </span>
            <div className="flex-col items-start leading-tight flex">
              <span className="font-mono text-sm font-bold text-foreground">
                ${formatMoney(realBalance)}
              </span>
            </div>
            {/* <span className="font-mono text-sm font-bold text-foreground sm:hidden">
              ${formatMoney(realBalance)}
            </span> */}
          </Button>

          <Modal
            open={walletOpen}
            onClose={() => setWalletOpen(false)}
            title={
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-xs font-bold text-foreground">
                  {initialsFor(user.name)}
                </span>
                <div className="leading-tight">
                  <div className="text-base font-bold">{user.name}</div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted">
                    {user.email}
                  </div>
                </div>
              </div>
            }
            footer={
              <div className="flex w-full items-center justify-between gap-2">
                <Button
                  variant="destructive-soft"
                  onClick={() => {
                    logout();
                    setWalletOpen(false);
                  }}
                >
                  Sign Out
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => setWalletOpen(false)}
                >
                  Close
                </Button>
              </div>
            }
          >
            <div className="flex flex-col gap-4">
              <Button
                type="button"
                variant="secondary"
                size="none"
                onClick={() => {
                  setWalletOpen(false);
                  navigateTo('/profile');
                }}
                className="group relative w-full justify-between gap-3 overflow-hidden rounded-lg p-3.5"
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-foreground/40 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                />
                <span className="relative flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-foreground">
                    <svg
                      viewBox="0 0 24 24"
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </span>
                  <span className="flex flex-col items-start leading-tight">
                    <span className="text-sm font-bold text-foreground">
                      View full profile
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                      Stats · ledger · settings
                    </span>
                  </span>
                </span>
                <span className="relative inline-flex items-center text-violet-light transition-transform duration-300 group-hover:translate-x-1">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14M13 5l7 7-7 7" />
                  </svg>
                </span>
              </Button>

              <div className="rounded-lg bg-secondary p-4 text-center">
                <div className="text-xs uppercase tracking-wider text-muted">
                  Available balance
                </div>
                <div className="mt-1 font-mono text-3xl font-bold text-success">
                  ${formatMoney(realBalance)}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 rounded-lg border border-border bg-card p-3 text-xs">
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted">
                    Phone
                  </span>
                  <span className="font-mono font-semibold text-foreground/80">
                    {user.phone}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted">
                    Email
                  </span>
                  <span className="truncate font-mono font-semibold text-foreground/80">
                    {user.email}
                  </span>
                </div>
              </div>

              <Paragraph variant="lead">
                This is a mocked wallet for demo purposes — top up any time.
              </Paragraph>
              <div className="grid grid-cols-3 gap-2">
                {[100, 500, 1000].map((amt) => (
                  <Button
                    key={amt}
                    variant="secondary"
                    onClick={() => void topUpReal(amt)}
                  >
                    +${amt}
                  </Button>
                ))}
              </div>
            </div>
          </Modal>
        </>
      )}
    </>
  );
}
