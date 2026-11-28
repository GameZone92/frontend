import { Fragment } from 'react';
import { Link } from '@shared/components/ui';
import { navigateTo } from '@shared/utils/navigation';
import type { Inline } from '../data/overview';

/** Renders paragraph runs; `/…` links navigate in-app, others open a new tab. */
export function RichText({ runs }: { runs: Inline[] }) {
  return (
    <>
      {runs.map((run, i) => {
        if (typeof run === 'string') return <Fragment key={i}>{run}</Fragment>;
        const internal = run.href.startsWith('/');
        return (
          <Link
            key={i}
            href={run.href}
            external={!internal}
            className="font-bold"
            onClick={
              internal
                ? (e) => {
                    e.preventDefault();
                    navigateTo(run.href);
                  }
                : undefined
            }
          >
            {run.text}
          </Link>
        );
      })}
    </>
  );
}
