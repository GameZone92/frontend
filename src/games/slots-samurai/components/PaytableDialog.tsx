import { useState } from 'react';
import { GameModal, GameTabs, cn, formatMoney } from '../../core';
import { PAYLINES, SYMBOLS, slotEngine, theoreticalRtp, type Payline, type SymbolId } from '../engine';
import { useSlotsSamuraiStore } from '../store/slotsSamuraiStore';
import { CELL_H, lineColor, linePoints } from './paylineGeometry';
import { SymbolArt, SymbolDefs } from './SymbolArt';

const CONFIG = slotEngine.config;
const PAY_ORDER: SymbolId[] = ['WILD', 'RED_SAMURAI', 'BLUE_SAMURAI', 'KATANA', 'DRAGON', 'MASK', 'A', 'K', 'Q', 'J', 'TEN'];

let rtpCache: ReturnType<typeof theoreticalRtp> | null = null;
/** Exact figures, computed once on first open (≈0.2 s). */
const rtpFigures = () => (rtpCache ??= theoreticalRtp(slotEngine));

type Tab = 'symbols' | 'paylines' | 'features';

/** A 5 × 3 board with one payline drawn through it. */
export function PaylineDiagram({ line, index, large, active }: { line: Payline; index: number; large?: boolean; active?: boolean }) {
  return (
    <svg viewBox={`0 0 500 ${CELL_H * 3}`} className={cn('ss-line-diagram', large && 'is-large', active && 'is-active')} aria-hidden>
      {Array.from({ length: 15 }, (_, i) => {
        const reel = i % 5;
        const row = Math.floor(i / 5);
        const on = line[reel] === row;
        return (
          <rect
            key={i}
            x={reel * 100 + 6}
            y={row * CELL_H + 6}
            width={88}
            height={CELL_H - 12}
            rx={10}
            className={cn('ss-line-cell', on && 'is-on')}
            style={on ? { fill: lineColor(index) } : undefined}
          />
        );
      })}
      <polyline points={linePoints(line)} fill="none" stroke={lineColor(index)} strokeWidth={large ? 8 : 12} strokeLinejoin="round" strokeLinecap="round" opacity="0.9" />
    </svg>
  );
}

function SymbolsTab() {
  const bet = useSlotsSamuraiStore((s) => s.bet);
  const lineBet = slotEngine.lineBet(bet);
  return (
    <div className="flex flex-col gap-4">
      <p className="text-(length:--g-text-xs) text-(--g-muted)">
        Pays shown for a ${formatMoney(bet)} total bet (${formatMoney(lineBet)} per line) and, in brackets, in multiples of the line bet. Wins pay
        left to right from reel 1, the highest win per line; wins on different lines add up.
      </p>
      <div className="ss-paytable-grid">
        {PAY_ORDER.map((id) => {
          const row = CONFIG.paytable[id]!;
          return (
            <div key={id} className={cn('ss-paytable-item', SYMBOLS[id].tier === 'high' && 'is-high', id === 'WILD' && 'is-wild')}>
              <SymbolArt id={id} className="ss-paytable-art" />
              <div className="min-w-0 flex-1">
                <div className="truncate font-bold text-(--g-fg)">{SYMBOLS[id].name}</div>
                <dl className="ss-paytable-pays">
                  {([5, 4, 3] as const).map((n) => (
                    <div key={n}>
                      <dt>{n}×</dt>
                      <dd>
                        ${formatMoney(row[n] * lineBet)} <span>({row[n]})</span>
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          );
        })}
      </div>
      <div className="ss-paytable-specials">
        {(['WILD', 'SCATTER'] as const).map((id) => (
          <div key={id} className="ss-paytable-item is-special">
            <SymbolArt id={id} className="ss-paytable-art" />
            <div>
              <div className="font-bold text-(--g-fg)">{SYMBOLS[id].name}</div>
              <p className="text-(length:--g-text-xs) text-(--g-muted)">{SYMBOLS[id].blurb}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PaylinesTab() {
  const [active, setActive] = useState(0);
  return (
    <div className="flex flex-col gap-3">
      <div className="ss-line-feature">
        <PaylineDiagram line={PAYLINES[active]!} index={active} large />
        <p className="text-center text-(length:--g-text-sm) font-bold text-(--g-fg)">
          Payline {active + 1} <span className="font-normal text-(--g-muted)">· rows {PAYLINES[active]!.map((r) => ['top', 'mid', 'bottom'][r]).join(' → ')}</span>
        </p>
      </div>
      <div className="ss-line-grid" role="listbox" aria-label="Paylines">
        {PAYLINES.map((line, i) => (
          <button
            key={i}
            type="button"
            role="option"
            aria-selected={i === active}
            className={cn('ss-line-tile', i === active && 'is-active')}
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            onClick={() => setActive(i)}
          >
            <span className="ss-line-number">{i + 1}</span>
            <PaylineDiagram line={line} index={i} active={i === active} />
          </button>
        ))}
      </div>
      <p className="text-(length:--g-text-xs) text-(--g-muted)">All {PAYLINES.length} lines are always played. A win must start on reel 1 and run left to right on consecutive reels.</p>
    </div>
  );
}

function FeaturesTab() {
  const rtp = rtpFigures();
  const fs = CONFIG.freeSpins;
  return (
    <div className="flex flex-col gap-4 text-(length:--g-text-sm) text-(--g-fg)/90">
      <section className="ss-feature-block is-night">
        <h3>Free Spins</h3>
        <p>
          A Scatter on each of reels 2, 3 and 4 awards <b>{fs.award} Free Spins</b> at the triggering bet. Every free-spin win is <b>×{fs.winMultiplier}</b>{' '}
          and every reel carries extra Wilds. Three Scatters during the round add <b>+{fs.retrigger}</b>, up to <b>{fs.max}</b> spins per round. The scene turns to
          a moonlit night and a separate tally tracks the round.
        </p>
        <p className="text-(--g-muted)">About 1 in {Math.round(1 / rtp.freeSpinsTriggerChance)} spins · average round {rtp.expectedFreeSpins.toFixed(1)} spins.</p>
      </section>
      <section className="ss-feature-block">
        <h3>Return to player</h3>
        <dl className="ss-rtp-table">
          <div>
            <dt>Theoretical RTP</dt>
            <dd>{(rtp.total * 100).toFixed(2)}%</dd>
          </div>
          <div>
            <dt>Base game lines</dt>
            <dd>{(rtp.baseLines * 100).toFixed(2)}%</dd>
          </div>
          <div>
            <dt>Free Spins</dt>
            <dd>{(rtp.freeSpins * 100).toFixed(2)}%</dd>
          </div>
          <div>
            <dt>Volatility</dt>
            <dd className="capitalize">{CONFIG.volatility}</dd>
          </div>
          <div>
            <dt>Bet range</dt>
            <dd>
              ${formatMoney(CONFIG.bet.min)} – ${formatMoney(CONFIG.bet.max)}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}

export function PaytableDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [tab, setTab] = useState<Tab>('symbols');
  return (
    <GameModal open={open} onClose={onClose} title="Paytable" size="xl">
      <SymbolDefs />
      <div className="flex flex-col gap-4">
        <GameTabs
          tabs={[
            { id: 'symbols', label: 'Symbols' },
            { id: 'paylines', label: `Paylines (${PAYLINES.length})` },
            { id: 'features', label: 'Features & RTP' },
          ]}
          value={tab}
          onChange={setTab}
        />
        {tab === 'symbols' ? <SymbolsTab /> : tab === 'paylines' ? <PaylinesTab /> : <FeaturesTab />}
      </div>
    </GameModal>
  );
}
