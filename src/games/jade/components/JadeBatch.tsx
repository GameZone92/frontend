import type { CSSProperties } from 'react';
import { cn } from '../../core';
import { BATCH_LEAD } from '../store/jadeStore';
import type { JadeGem } from '../types';
import { JadeStone } from './JadeStone';

interface JadeBatchProps {
  /** Stones in the batch. */
  count: number;
  /** Their gems, in the order the laser reaches them; empty until the batch is cut. */
  gems: JadeGem[];
  /** Steps the belt has moved the batch: stone n is under the laser at n + BATCH_LEAD. */
  moved: number;
  /** How many have reached the laser; the last one is under it until cut. */
  at: number;
  /** How many the laser has cut. */
  cut: number;
  /** Picks the stones' art, so they alternate along the line. */
  seed: number;
}

/*
 * A batch on the belt: its stones in a line, zigzagging between the front lane
 * and the back one. It waits off the belt's left end, so the belt shows empty
 * until the batch is cut; then the belt brings the stones in one at a time,
 * stopping each under the laser in the middle, and carries the cut ones off to
 * the right. Only the stones on or near the stage are mounted, but the line
 * itself always is, so the belt can ease it in. Layout and motion are in
 * components/jade.css.
 */
export function JadeBatch({
  count,
  gems,
  moved,
  at,
  cut,
  seed,
}: JadeBatchProps) {
  // Stone `moved - BATCH_LEAD` is under the laser; the stage spans about two steps either side
  const under = moved - BATCH_LEAD;
  const stones: number[] = [];
  for (
    let i = Math.max(0, under - 3);
    i <= Math.min(count - 1, under + 2);
    i++
  ) {
    stones.push(i);
  }

  return (
    <div
      className="g-jade-batch"
      style={
        {
          '--g-jade-moved': moved,
          '--g-jade-lead': BATCH_LEAD,
        } as CSSProperties
      }
    >
      {stones.map((i) => (
        <div
          key={i}
          className={cn('g-jade-car', i % 2 ? 'is-back' : 'is-front')}
          style={{ '--g-jade-car': i } as CSSProperties}
        >
          <div className="g-jade-stone-wrap">
            <JadeStone
              status={i < cut ? 'revealed' : i < at ? 'cutting' : 'idle'}
              gem={i < cut ? (gems[i] ?? null) : null}
              // Round and oval alternate along each lane
              seed={seed + i + (i >> 1)}
              // The tally above the belt counts the finds
              badge={false}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
