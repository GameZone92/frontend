import type { ReactNode } from 'react';

import { cn } from '@shared/lib/cn';
import { Link } from './Link';

export interface TabItem {
  id: string;
  label: ReactNode;
  /** When set the tab is a real link (own URL); clicks still call `onChange`. */
  href?: string;
  icon?: ReactNode;
}

interface TabsProps {
  items: TabItem[];
  value: string;
  onChange: (id: string) => void;
  'aria-label'?: string;
  className?: string;
}

/** Segmented tab bar. Tabs with an `href` are anchors, so each keeps its own URL. */
export function Tabs({
  items,
  value,
  onChange,
  'aria-label': ariaLabel,
  className,
}: TabsProps) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        'surface-sheen flex gap-1 overflow-x-auto rounded-lg border border-border bg-card p-1.5 max-w-fit',
        className,
      )}
    >
      {items.map((item) => (
        <Link
          key={item.id}
          variant="tab"
          role="tab"
          href={item.href ?? `#${item.id}`}
          aria-selected={item.id === value}
          data-active={item.id === value}
          onClick={(e) => {
            e.preventDefault();
            onChange(item.id);
          }}
        >
          {item.icon}
          {item.label}
        </Link>
      ))}
    </div>
  );
}
