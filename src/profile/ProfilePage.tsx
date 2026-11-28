import { ArrowLeft } from 'lucide-react';
import { useAuthStore, useCurrentUser } from '@shared/store/authStore';
import { Button, Heading, Paragraph, Tag } from '@shared/components/ui';
import { ProfileStats } from './components/ProfileStats';
import { ProfileHeader } from './components/ProfileHeader';
import { TransactionHistory } from './components/TransactionHistory';
import { WalletCard } from './components/WalletCard';

interface ProfilePageProps {
  onSignedOut: () => void;
  onBack: () => void;
}

/** Account page: identity, demo wallet, lifetime stats and the round ledger. */
export function ProfilePage({ onSignedOut, onBack }: ProfilePageProps) {
  const user = useCurrentUser();
  const logout = useAuthStore((s) => s.logout);

  if (!user) return null;

  const handleSignOut = () => {
    logout();
    onSignedOut();
  };

  return (
    <div className="pb-2">
      <section className="section">
        <div className="mb-6 flex flex-col gap-4 content-sm:flex-row content-sm:items-end content-sm:justify-between">
          <div>
            <Tag as="div" variant="eyebrow-accent">
              Account
            </Tag>
            <Heading as="h1" variant="display">
              My account
            </Heading>
            <Paragraph variant="lead" className="mt-3 max-w-2xl">
              Your profile, demo wallet and every round you have played, in one
              place.
            </Paragraph>
          </div>
          <Button
            type="button"
            variant="secondary"
            onClick={onBack}
            className="self-start content-sm:self-auto"
          >
            <ArrowLeft />
            Back to home
          </Button>
        </div>
        <div className="grid grid-cols-1 gap-5 content-md:grid-cols-[1.5fr_1fr]">
          <ProfileHeader onSignOut={handleSignOut} />
          <WalletCard />
        </div>
      </section>

      <ProfileStats />

      <TransactionHistory />
    </div>
  );
}
