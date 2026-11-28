import { useIsDemoSession } from '../../core/platform';
import { SYMBOLS } from '../engine';
import { useSlotsSamuraiStore } from '../store/slotsSamuraiStore';
import type { SlotRecord } from '../types';

/** The bet history of the active wallet (demo or signed-in), newest first. */
export function useSlotRecords(): SlotRecord[] {
  const isDemo = useIsDemoSession();
  return useSlotsSamuraiStore((s) => (isDemo ? s.demoHistory : s.history));
}

/** One line about what happened in a history row. */
export function describeRecord(r: SlotRecord): string {
  const parts: string[] = [];
  if (r.lines.length) {
    const best = r.lines.reduce((a, b) => (b.pay > a.pay ? b : a));
    parts.push(`${r.lines.length} line${r.lines.length === 1 ? '' : 's'} · best ${best.count}× ${SYMBOLS[best.symbol].name}`);
  }
  if (r.scatterTriggered) parts.push(r.kind === 'free' ? `retrigger +${r.retriggerAdded}` : 'Free Spins!');
  return parts.join(' · ') || 'No win';
}
