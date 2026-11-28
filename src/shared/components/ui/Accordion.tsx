import { useState, type ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';

export interface AccordionItem {
  id: string;
  title: ReactNode;
  content: ReactNode;
}

interface AccordionProps {
  items: AccordionItem[];
  /** Id of the row open on first render (none when omitted). */
  defaultOpenId?: string | null;
}

/** Single-open disclosure list (landing FAQ look). */
export function Accordion({ items, defaultOpenId = null }: AccordionProps) {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId);

  return (
    <div className="faq-list">
      {items.map(({ id, title, content }) => (
        <details className="faq-row" key={id} open={openId === id}>
          <summary
            onClick={(e) => {
              e.preventDefault();
              setOpenId(openId === id ? null : id);
            }}
          >
            {title}
            <ChevronRight />
          </summary>
          {content}
        </details>
      ))}
    </div>
  );
}
