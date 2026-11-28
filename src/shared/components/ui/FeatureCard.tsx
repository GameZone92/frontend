import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

import { Heading } from './Heading';
import { Tag } from './Tag';

interface FeatureCardProps {
  icon: LucideIcon;
  /** Small counter above the title (e.g. "01"). */
  step?: string;
  title: ReactNode;
  children: ReactNode;
}

/** Icon tile + title + copy card. Lay several out inside a `.workflow` grid. */
export function FeatureCard({
  icon: Icon,
  step,
  title,
  children,
}: FeatureCardProps) {
  return (
    <div className="workflow-item">
      <span className="step-icon">
        <Icon />
      </span>
      <div>
        {step ? (
          <Tag as="div" variant="step">
            {step}
          </Tag>
        ) : null}
        <Heading as="h3" variant="item">
          {title}
        </Heading>
        {children}
      </div>
    </div>
  );
}
