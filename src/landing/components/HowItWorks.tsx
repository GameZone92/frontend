import { Code2, Package, Play, Zap, type LucideIcon } from 'lucide-react';
import { FeatureCard, Paragraph } from '@shared/components/ui';
import { STEPS } from '../data/catalog';
import { SectionHeading } from './SectionHeading';

const STEP_ICONS: LucideIcon[] = [Play, Code2, Zap];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="section">
      <SectionHeading
        icon={Package}
        title="From play to production"
        meta="3 steps"
      />
      <div className="workflow">
        {STEPS.map(({ title, text }, i) => (
          <FeatureCard
            key={title}
            icon={STEP_ICONS[i] ?? Play}
            step={`0${i + 1}`}
            title={title}
          >
            <Paragraph variant="small">{text}</Paragraph>
          </FeatureCard>
        ))}
      </div>
    </section>
  );
}
