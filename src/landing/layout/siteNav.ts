import type { MouseEvent } from 'react';
import { navigateTo } from '@shared/utils/navigation';

/**
 * Props for a link to a landing-page section. On the landing page it is a
 * plain `#id` anchor; from any other route it navigates home and App scrolls
 * to the section once the landing content has mounted.
 */
export function sectionLink(
  id: string,
  onLanding: boolean,
  after?: () => void,
) {
  return {
    href: onLanding ? `#${id}` : `/#${id}`,
    onClick: (e: MouseEvent<HTMLAnchorElement>) => {
      after?.();
      if (onLanding) return;
      e.preventDefault();
      navigateTo(`/#${id}`);
    },
  };
}

/** The All Originals page (every installed game). */
export const ORIGINALS_PATH = '/games';
