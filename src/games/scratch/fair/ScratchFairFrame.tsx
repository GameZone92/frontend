import { GameParagraph, cn, formatMultiplier, type FairFrameProps } from '../../core';
import '../skin.css';
import { Cell } from '../components/ScratchStage';
import { ScratchSymbolIcon } from '../components/ScratchSymbolIcon';
import { SYMBOL_LABEL, SYMBOL_TONE } from '../utils/scratch';
import type { ScratchSymbol } from '../types';
import type { ScratchFairResult } from './index';

const noop = () => undefined;

/** Static picture of a scratch round: the fully scratched 3x3 card. */
export function ScratchFairFrame({ snapshot }: FairFrameProps<ScratchFairResult>) {
  const { cells, winSymbol } = snapshot.result;
  const known = cells.length === 9;

  return (
    <div className="flex w-full max-w-[300px] flex-col items-center gap-3">
      <div className="w-full rounded-(--g-radius-lg) bg-(--g-surface-2) p-2.5">
        <div className="grid grid-cols-3 gap-2">
          {known
            ? cells.map((cellItem, i) => {
                const sym = typeof cellItem === 'string' ? cellItem : ((cellItem as any)?.symbol ?? 'cherry');
                const cleanSym = (String(sym).toLowerCase().trim() as ScratchSymbol) || 'cherry';
                return (
                  <Cell
                    key={i}
                    symbol={cleanSym}
                    revealed
                    highlight={winSymbol != null && cleanSym === winSymbol}
                    disabled
                    onClick={noop}
                  />
                );
              })
            : Array.from({ length: 9 }, (_, i) => (
                <Cell key={i} symbol="cherry" revealed={false} highlight={false} disabled onClick={noop} />
              ))}
        </div>
      </div>
      <GameParagraph variant="hint" className="flex items-center gap-1.5">
        {winSymbol && SYMBOL_LABEL[winSymbol] ? (
          <>
            <span className={cn('inline-flex items-center gap-1 font-bold', SYMBOL_TONE[winSymbol])}>
              <ScratchSymbolIcon symbol={winSymbol} className="size-4" />
              {SYMBOL_LABEL[winSymbol]} ×3
            </span>
            <span>· paid {formatMultiplier(snapshot.multiplier)}</span>
          </>
        ) : (
          'No three of a kind'
        )}
      </GameParagraph>
    </div>
  );
}
