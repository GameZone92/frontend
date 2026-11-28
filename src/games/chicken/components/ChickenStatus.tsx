import { StageStatus } from '../../core';
import { useChickenStore } from '../store/chickenStore';

export function ChickenStatus() {
  const status = useChickenStore((s) => s.status);
  const currentLane = useChickenStore((s) => s.currentLane);
  const totalLanes = useChickenStore((s) => s.totalLanes);
  const lastResult = useChickenStore((s) => s.lastResult);

  if (status === 'playing') {
    return (
      <StageStatus tone="accent">
        {currentLane < 0
          ? `Starting Curb · 1/${totalLanes}`
          : `Lane ${currentLane + 1}/${totalLanes}`}
      </StageStatus>
    );
  }

  if (lastResult == null) {
    return <StageStatus>Ready to Cross</StageStatus>;
  }

  return lastResult.kind === 'win' ? (
    <StageStatus tone="win">Cashed Out</StageStatus>
  ) : (
    <StageStatus tone="loss">Busted</StageStatus>
  );
}
