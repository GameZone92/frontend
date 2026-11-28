import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Heading, Tag } from '@shared/components/ui';

interface SectionHeadingProps {
  icon: LucideIcon;
  title: string;
  /** Right-hand note (e.g. "3 simple steps"). */
  meta?: ReactNode;
}

/** Icon + title on the left, small meta note on the right. */
export function SectionHeading({ icon: Icon, title, meta }: SectionHeadingProps) {
  return (
    <div className="section-heading">
      <Heading variant="section">
        <Icon />
        {title}
      </Heading>
      {meta ? <Tag variant="meta">{meta}</Tag> : null}
    </div>
  );
}
