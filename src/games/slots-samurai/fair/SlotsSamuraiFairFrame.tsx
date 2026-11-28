import { GameHeading, GameParagraph, cn, formatMoney, type FairFrameProps } from '../../core';
import { SymbolArt, SymbolDefs } from '../components/SymbolArt';
import { PAYLINES, evaluateLines, isSymbolId, slotEngine, type SymbolId } from '../engine';
import type { SlotsSamuraiFairResult } from './index';
import '../skin.css';

function Readout({ label, value }: { label: string; value: string }) {
  return (
    <div className="g-glass flex min-w-0 flex-1 flex-col gap-1 rounded-(--g-radius) px-2 py-2 frame-sm:px-3">
      <GameHeading as="span" variant="eyebrow" className="truncate whitespace-nowrap">
        {label}
      </GameHeading>
      <span className="font-(family-name:--g-font-heading) text-(length:--g-text-base) font-bold tabular-nums leading-none text-(--g-fg)">{value}</span>
    </div>
  );
}

/** Static picture of a spin: the five stops, the window they show and what it paid. */
export function SlotsSamuraiFairFrame({ snapshot }: FairFrameProps<SlotsSamuraiFairResult>) {
  const r = snapshot.result;
  const grid = (r.grid ?? []).map((col) => col.filter(isSymbolId)) as SymbolId[][];
  const complete = grid.length === slotEngine.config.reels && grid.every((c) => c.length === slotEngine.config.rows);
  const wins = complete ? evaluateLines(grid, PAYLINES, slotEngine.config.paytable) : [];
  const winCells = new Set(wins.flatMap((w) => w.cells.map(([reel, row]) => `${reel}:${row}`)));

  return (
    <div className="flex w-full max-w-[520px] flex-col items-center gap-3">
      <SymbolDefs />
      <GameHeading as="span" variant="stage-value" className={cn('text-(length:--g-text-4xl)', r.win > 0 ? 'text-(--g-success)' : 'text-(--g-muted)')}>
        ${formatMoney(r.win)}
      </GameHeading>
      <GameParagraph variant="hint">
        {r.mode === 'free' ? `Free spin at $${formatMoney(r.bet)} (wins ×${r.winMultiplier})` : `Spin at $${formatMoney(r.bet)}`}
        {wins.length ? ` · ${wins.length} winning line${wins.length === 1 ? '' : 's'} (${wins.map((w) => w.lineIndex + 1).join(', ')})` : ''}
        {r.scatterTriggered ? ' · Free Spins triggered' : ''}
      </GameParagraph>

      {complete ? (
        <div className="ss-fair-grid">
          {Array.from({ length: slotEngine.config.rows }, (_, row) =>
            grid.map((col, reel) => (
              <div key={`${reel}-${row}`} className={cn('ss-fair-cell', winCells.has(`${reel}:${row}`) && 'is-win')}>
                <SymbolArt id={col[row]!} />
              </div>
            )),
          )}
        </div>
      ) : (
        <GameParagraph variant="hint">This round has no reel window to show.</GameParagraph>
      )}

      <div className="flex w-full gap-2">
        <Readout label="Reel stops" value={r.stops.length ? r.stops.map((s) => s + 1).join(' · ') : '—'} />
        <Readout label="Line pay" value={`${r.linePay}× line`} />
      </div>
    </div>
  );
}
