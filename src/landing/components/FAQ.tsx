import { ArrowRight, Layers } from 'lucide-react';
import { Accordion, Button, Paragraph } from '@shared/components/ui';
import { FAQS } from '../data/catalog';
import { SectionHeading } from './SectionHeading';

interface FAQProps {
  onRequestQuote: () => void;
}

const FAQ_ITEMS = FAQS.map(([q, a]) => ({
  id: q,
  title: q,
  content: <Paragraph>{a}</Paragraph>,
}));

export function FAQ({ onRequestQuote }: FAQProps) {
  return (
    <section id="faq" className="section">
      <SectionHeading
        icon={Layers}
        title="Frequently asked questions"
        meta={`${FAQS.length} answers`}
      />
      <Accordion items={FAQ_ITEMS} defaultOpenId={FAQ_ITEMS[0]?.id} />
      <div className="faq-contact">
        <div>
          <strong>Still got questions?</strong>
          <Paragraph variant="small">
            Drop your email — we&apos;ll answer within 24 hours.
          </Paragraph>
        </div>
        <Button variant="secondary" size="sm" onClick={onRequestQuote}>
          Get in touch <ArrowRight />
        </Button>
      </div>
    </section>
  );
}
