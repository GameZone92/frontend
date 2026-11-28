import type { HistoryColumn } from '../../composites/RoundHistoryPanel';
import type { FairRoundSnapshot } from '../types';
import { VerifyBetCell } from './VerifyBetCell';

/**
 * The "Verify" column of a round-history table: shows the bet id of the row
 * and opens the bet details dialog. `toSnapshot` maps a row to its snapshot
 * (usually through `snapshotForRow`, so stored snapshots win over rebuilt ones).
 */
export function fairVerifyColumn<T>(toSnapshot: (row: T) => FairRoundSnapshot): HistoryColumn<T> {
  return {
    key: 'verify',
    header: 'Fairness',
    render: (row) => <VerifyBetCell snapshot={toSnapshot(row)} />,
  };
}
