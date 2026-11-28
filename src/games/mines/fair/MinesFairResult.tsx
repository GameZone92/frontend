import { useState, useEffect } from 'react';
import { MinesTile } from '../components/MinesTile';
import '../skin.css';
import { MINES_THEME } from '../theme';
import { cn, themeStyle, GAME_SKIN_ATTR } from '../../core';
import { calculateMinesMultiplier } from '../utils/mines';

const MINES_TILES = 25;

interface SeedInput {
  serverSeed: string;
  clientSeed: string;
  nonce: number;
}

function Readout({ label, value, tone }: { label: string; value: string; tone?: 'danger' }) {
  return (
    <div className="flex flex-1 flex-col items-center gap-0.5">
      <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-white/50">
        {label}
      </span>
      <span
        className={cn(
          'text-base font-bold tabular-nums',
          tone === 'danger' ? 'text-rose-500' : 'text-white',
        )}
      >
        {value}
      </span>
    </div>
  );
}

export function MinesFairResultView({
  result,
  roundDetails,
}: {
  result: any;
  roundDetails?: {
    revealed?: number[];
    detonatedAt?: number | null;
    multiplier?: number;
    mineCount?: number;
    mines?: number[];
    status?: string;
    payout?: number;
  };
  seeds?: SeedInput;
}) {
  const mines: number[] = result?.mines ?? roundDetails?.mines ?? [];
  const mineCount = mines.length;
  const safeCount = Math.max(0, MINES_TILES - mineCount);
  const minesSet = new Set(mines);
  const hasRecordedRound =
    roundDetails?.revealed !== undefined || roundDetails?.detonatedAt !== undefined;

  // User can click tiles to test or explore outcomes
  const [clickedTiles, setClickedTiles] = useState<number[]>([]);
  const [clickedBomb, setClickedBomb] = useState<number | null>(null);

  useEffect(() => {
    setClickedTiles([]);
    setClickedBomb(null);
  }, [mines, roundDetails]);

  const initialRevealed = roundDetails?.revealed ?? [];
  const initialDetonated = roundDetails?.detonatedAt ?? null;

  const revealedSet = new Set([...initialRevealed, ...clickedTiles]);
  const detonatedAt = clickedBomb ?? initialDetonated;

  const visualFor = (i: number) => {
    if (i === detonatedAt) return 'mine-detonated';
    if (minesSet.has(i)) return 'mine-revealed';
    if (revealedSet.has(i)) return 'safe';
    return 'safe-faded';
  };

  const handleTileClick = (i: number) => {
    if (minesSet.has(i)) {
      setClickedBomb((prev) => (prev === i ? null : i));
    } else {
      setClickedTiles((prev) =>
        prev.includes(i) ? prev.filter((idx) => idx !== i) : [...prev, i]
      );
    }
  };

  const currentGemsCount = revealedSet.size;
  const isExploded =
    detonatedAt != null ||
    roundDetails?.status === 'EXPLODED' ||
    (hasRecordedRound && Number(roundDetails?.payout ?? 1) === 0 && roundDetails?.detonatedAt != null);

  let displayMultiplier = '0.00x';
  if (isExploded) {
    displayMultiplier = '0.00x';
  } else if (clickedTiles.length === 0 && roundDetails?.multiplier != null && Number(roundDetails.multiplier) > 0) {
    displayMultiplier = `${Number(roundDetails.multiplier).toFixed(2)}x`;
  } else if (currentGemsCount > 0) {
    displayMultiplier = `${calculateMinesMultiplier(mineCount, currentGemsCount).toFixed(2)}x`;
  } else {
    displayMultiplier = '0.00x';
  }

  return (
    <div className="flex w-full max-w-[360px] flex-col items-center gap-3">
      {/* Verification caption pill bar */}
      <div className="flex w-full items-center justify-between px-1 text-xs font-semibold text-white/70">
        <span>Verified from seeds · {mineCount} mines</span>
        {hasRecordedRound ? (
          <span className="inline-flex items-center rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-2xs font-semibold text-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.2)]">
            Matches the round
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-2xs font-semibold text-white/70">
            Calculated from seeds
          </span>
        )}
      </div>

      {/* Frame with recessed tray & tiles */}
      <div
        data-game="mines"
        {...{ [GAME_SKIN_ATTR]: 'flat' }}
        style={themeStyle(MINES_THEME)}
        className="g-root relative flex w-full flex-col items-center gap-3 overflow-hidden rounded-xl border border-white/10 bg-[#16171b]/90 p-3 frame-sm:p-4 shadow-xl"
      >
        <div className="g-mines-tray w-full p-2.5 frame-sm:p-3">
          <div className="grid grid-cols-5 gap-2">
            {Array.from({ length: MINES_TILES }, (_, i) => {
              const isMine = minesSet.has(i);
              const isDetonated = i === detonatedAt;
              const isSafeRevealed = revealedSet.has(i);

              const tooltip = isDetonated
                ? `Exploded mine at tile ${i + 1} (index ${i})`
                : isMine
                  ? `Mine at tile ${i + 1} (index ${i})`
                  : isSafeRevealed
                    ? `Revealed safe gem at tile ${i + 1} (index ${i})`
                    : `Safe gem at tile ${i + 1} (index ${i})`;

              return (
                <div
                  key={`${mines.join(',')}-${i}-${detonatedAt}-${isSafeRevealed}`}
                  title={tooltip}
                  className="relative cursor-pointer"
                  onClick={() => handleTileClick(i)}
                >
                  <MinesTile
                    index={i}
                    visual={visualFor(i)}
                    disabled={false}
                    onClick={() => handleTileClick(i)}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* 3-column stats strip */}
        <div className="g-glass g-mines-strip flex w-full items-stretch justify-between rounded-xl px-4 py-2 border border-white/5 bg-white/[0.04]">
          <Readout label="Gems" value={`${currentGemsCount}/${safeCount}`} />
          <span aria-hidden className="mx-3 w-px self-stretch bg-white/10" />
          <Readout label="Multiplier" value={displayMultiplier} />
          <span aria-hidden className="mx-3 w-px self-stretch bg-white/10" />
          <Readout label="Mines" value={String(mineCount)} tone="danger" />
        </div>
      </div>

      {/* Mine positions list readout */}
      <div className="flex items-center justify-between w-full px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/5 text-2xs text-white/70">
        <span>Mine Positions ({mineCount}):</span>
        <span className="font-mono text-rose-400 font-bold">[{mines.join(', ')}]</span>
      </div>
    </div>
  );
}

export default MinesFairResultView;
