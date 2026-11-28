import { Hash, Server, UserRound, type LucideIcon } from 'lucide-react';
import { Accordion, FeatureCard, Paragraph } from '@shared/components/ui';
import { SectionHeading } from '@/landing/components/SectionHeading';
import {
  FAQ_SECTION,
  OVERVIEW_FAQS,
  OVERVIEW_SECTIONS,
} from '../data/overview';
import { RichText } from './RichText';

const CARD_ICONS: LucideIcon[] = [Server, UserRound, Hash];

const FAQ_ITEMS = OVERVIEW_FAQS.map(([q, a]) => ({
  id: q,
  title: q,
  content: <Paragraph>{a}</Paragraph>,
}));

export function OverviewTab() {
  return (
    <>
      {OVERVIEW_SECTIONS.map((section) => (
        <section key={section.id} className="section">
          <SectionHeading icon={section.icon} title={section.title} />
          <div className="flex max-w-4xl flex-col gap-4">
            {section.intro.map((runs, i) => (
              <Paragraph key={i} variant="lead">
                <RichText runs={runs} />
              </Paragraph>
            ))}
          </div>
          {section.cards ? (
            <div className="workflow my-5">
              {section.cards.map(({ term, text }, i) => (
                <FeatureCard
                  key={term}
                  icon={CARD_ICONS[i] ?? Hash}
                  step={`0${i + 1}`}
                  title={term}
                >
                  <Paragraph variant="small">{text}</Paragraph>
                </FeatureCard>
              ))}
            </div>
          ) : null}
          {section.outro ? (
            <div className="flex max-w-4xl flex-col gap-4">
              {section.outro.map((runs, i) => (
                <Paragraph key={i} variant="lead">
                  <RichText runs={runs} />
                </Paragraph>
              ))}
            </div>
          ) : null}
        </section>
      ))}

      <section className="section">
        <SectionHeading
          icon={FAQ_SECTION.icon}
          title={FAQ_SECTION.title}
          meta={`${OVERVIEW_FAQS.length} answers`}
        />
        <Accordion items={FAQ_ITEMS} defaultOpenId={FAQ_ITEMS[0]?.id} />
      </section>
    </>
  );
}
