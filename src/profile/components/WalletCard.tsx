import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Button, Card, Modal, Paragraph } from '@shared/components/ui';
import { STARTING_BALANCE, useAuthStore } from '@shared/store/authStore';
import { useWalletStore } from '@shared/store/walletStore';
import { formatMoney } from '@shared/utils/format';

const TOP_UPS = [100, 500, 1000];

const fmt = (n: number) =>
  n.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export function WalletCard() {
  const balance = useWalletStore((s) => s.balance);
  const topUp = useWalletStore((s) => s.topUp);
  const resetWallet = useAuthStore((s) => s.resetWallet);

  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <Card
      variant="surface"
      title="Wallet"
      action={
        <span className="flex items-center gap-2 text-xs font-medium text-success">
          <i aria-hidden className="size-1.5 rounded-full bg-success" />
          Active
        </span>
      }
      padded={false}
    >
      <div className="flex h-full flex-col gap-6 p-5 content-sm:p-7">
        <div className="flex flex-col gap-1">
          <span className="text-4xl font-semibold leading-none tabular-nums text-foreground wrap-anywhere content-sm:text-5xl">
            <span className="text-muted-foreground">$</span>
            {formatMoney(balance)}
          </span>
          <Paragraph variant="small" className="mt-2">
            Demo balance available to play. No real money.
          </Paragraph>
        </div>

        <div className="flex flex-col gap-2 border-t border-border pt-5">
          <span className="text-sm font-medium text-foreground">
            Quick top-up
          </span>
          <div className="grid grid-cols-3 gap-2">
            {TOP_UPS.map((amount) => (
              <Button
                key={amount}
                type="button"
                variant="secondary"
                className="px-2 tabular-nums"
                onClick={() => topUp(amount)}
              >
                +${amount}
              </Button>
            ))}
          </div>
        </div>

        <Button
          type="button"
          variant="destructive-soft"
          onClick={() => setConfirmOpen(true)}
          className="mt-auto"
        >
          <RotateCcw />
          Reset wallet
        </Button>
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        size="md"
        title="Reset your wallet?"
        footer={
          <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                resetWallet();
                setConfirmOpen(false);
              }}
            >
              Reset wallet
            </Button>
          </div>
        }
      >
        <Paragraph>
          Your current balance of{' '}
          <span className="font-semibold tabular-nums text-foreground">
            ${formatMoney(balance)}
          </span>{' '}
          will be replaced with the{' '}
          <span className="font-semibold tabular-nums text-success">
            ${fmt(STARTING_BALANCE)}
          </span>{' '}
          starter balance. This can't be undone. Your game history stays intact.
        </Paragraph>
      </Modal>
    </Card>
  );
}
