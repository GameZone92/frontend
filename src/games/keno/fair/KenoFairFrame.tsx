import { GameParagraph, Tile3D, cn, formatMultiplier, type FairFrameProps } from '../../core';
import '../skin.css';
import { Cell, type CellVisual } from '../components/KenoStage';
import { TOTAL_NUMBERS, countHits, multipliersFor } from '../utils/keno';
import type { KenoFairResult } from './index';

const noop = () => undefined;

/** Static picture of a keno round: the board with picks, draws and hits, plus the paytable. */
export function KenoFairFrame({ snapshot }: FairFrameProps<KenoFairResult>) {
  const { risk, picks, drawn } = snapshot.result;
  const picked = new Set(picks);
  const drawnSet = new Set(drawn);
  const hits = countHits(picks, drawn);
  const ladder = multipliersFor(risk, picks.length);

  const visualFor = (n: number): CellVisual => {
    const wasDrawn = drawnSet.has(n);
    const isPicked = picked.has(n);
    if (wasDrawn && isPicked) return 'hit';
    if (wasDrawn) return 'drawn';
    if (isPicked) return 'miss';
    return 'default';
  };

  return (
    <div className="flex w-full max-w-[460px] flex-col items-center gap-4">
      <div className="g-keno-tray w-full p-2.5 frame-sm:p-3">
        <div className="grid grid-cols-8 gap-1.5">
          {Array.from({ length: TOTAL_NUMBERS }, (_, i) => i + 1).map((n) => (
            <Cell key={n} number={n} visual={visualFor(n)} disabled onClick={noop} />
          ))}
        </div>
      </div>

      {ladder.length > 0 ? (
        <div className="flex w-full flex-wrap justify-center gap-1.5">
          {ladder.map((m, h) => {
            const active = h === hits;
            const isPayout = m > 0;
            return (
              <Tile3D
                as="div"
                key={h}
                tone={active && isPayout ? 'success' : 'neutral'}
                lift={active ? 5 : 3}
                radius={10}
                className={cn(
                  'flex w-14 flex-col items-center justify-center gap-0.5 px-1 py-1 text-center',
                  active ? (isPayout ? 'text-(--g-success-fg)' : 'text-(--g-fg)') : isPayout ? 'text-(--g-fg)/80' : 'text-(--g-muted)/60',
                )}
                style={isPayout || active ? undefined : { opacity: 0.6 }}
              >
                <span className="relative z-10 text-(length:--g-text-2xs) font-bold uppercase tracking-[0.06em] opacity-70">
                  {h} hit{h === 1 ? '' : 's'}
                </span>
                <span className="relative z-10 text-(length:--g-text-xs) font-bold tabular-nums leading-none">
                  {formatMultiplier(m)}
                </span>
              </Tile3D>
            );
          })}
        </div>
      ) : null}

      <GameParagraph variant="hint" className="text-center">
        {hits} hit{hits === 1 ? '' : 's'} of {picks.length} · {risk} risk
      </GameParagraph>
    </div>
  );
}
