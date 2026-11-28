import { Heading, Paragraph, Tabs, Tag } from '@shared/components/ui';
import { OverviewTab } from './components/OverviewTab';
import { SeedsTab } from './components/SeedsTab';
import { VerifyTab } from './components/VerifyTab';
import {
  PROVABLY_FAIR_TABS,
  isProvablyFairTab,
  provablyFairPath,
  type ProvablyFairTab,
} from './routes';

const TAB_ITEMS = PROVABLY_FAIR_TABS.map((t) => ({
  id: t.id,
  label: t.label,
  href: provablyFairPath(t.id),
}));

interface ProvablyFairPageProps {
  tab: ProvablyFairTab;
  onTabChange: (tab: ProvablyFairTab) => void;
}

/** Provably Fair info page: overview, bet verification and seed management. */
export function ProvablyFairPage({ tab, onTabChange }: ProvablyFairPageProps) {
  return (
    <div className="pb-2">
      <section className="section">
        <Tag as="div" variant="eyebrow-accent" live>
          Verifiable on every round
        </Tag>
        <Heading as="h1" variant="display">
          Provably Fair
        </Heading>
        <Paragraph variant="lead" className="mb-6 mt-3 max-w-2xl">
          Every GameZone Originals result can be checked by you, bet by bet, with
          no need to trust the operator.
        </Paragraph>
        <Tabs
          aria-label="Provably fair sections"
          items={TAB_ITEMS}
          value={tab}
          onChange={(id) => {
            if (isProvablyFairTab(id)) onTabChange(id);
          }}
        />
      </section>
      {tab === 'overview' ? <OverviewTab /> : null}
      {tab === 'verify' ? <VerifyTab /> : null}
      {tab === 'seeds' ? <SeedsTab /> : null}
    </div>
  );
}
