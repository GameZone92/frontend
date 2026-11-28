import { StatTile, StatsPanel, useIsDemoSession } from '../../core';
import { useHashDiceStore } from '../store/hashDiceStore';
import { computeMultiplier, winChance } from '../utils/hashdice';

export function HashDiceStats() {
  const isDemo = useIsDemoSession();
  const target = useHashDiceStore((s) => s.target);
  const mode = useHashDiceStore((s) => s.mode);
  const status = useHashDiceStore((s) => s.status);
  const history = useHashDiceStore((s) => (isDemo ? s.demoHistory : s.history));

  const multiplier = computeMultiplier(target, mode);
  const chance = winChance(target, mode);

  const totalBets = history.length;
  const wins = history.filter((r) => r.outcome === 'win').length;
  const winRate = totalBets > 0 ? (wins / totalBets) * 100 : 0;
  const totalWagered = history.reduce((sum, r) => sum + r.bet, 0);
  const totalProfit = history.reduce(
    (sum, r) => sum + (r.outcome === 'win' ? r.payout - r.bet : -r.bet),
    0,
  );

  return (
    <div className="flex flex-col gap-4">
      <StatsPanel live={status === 'rolling'} columns={2}>
        <StatTile
          label="Payout Multiplier"
          value={`${multiplier.toFixed(2)}x`}
          tone="success"
          hint="House Edge: 1.00%"
        />
        <StatTile
          label="Win Chance"
          value={`${(chance * 100).toFixed(2)}%`}
          tone="info"
          hint={mode === 'under' ? 'Roll under target' : 'Roll over target'}
        />
      </StatsPanel>

      <div className="grid grid-cols-2 gap-3 frame-sm:grid-cols-4">
        <div className="rounded-xl border border-white/10 bg-white/5 p-3">
          <span className="text-xs text-muted-foreground">Total Bets</span>
          <p className="text-xl font-bold font-mono">{totalBets}</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 p-3">
          <span className="text-xs text-muted-foreground">Win Rate</span>
          <p className="text-xl font-bold font-mono text-emerald-400">
            {winRate.toFixed(1)}%
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 p-3">
          <span className="text-xs text-muted-foreground">Total Wagered</span>
          <p className="text-xl font-bold font-mono">${totalWagered.toFixed(2)}</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 p-3">
          <span className="text-xs text-muted-foreground">Net Profit</span>
          <p
            className={`text-xl font-bold font-mono ${totalProfit >= 0 ? 'text-emerald-400' : 'text-red-400'
              }`}
          >
            {totalProfit >= 0 ? '+' : ''}${totalProfit.toFixed(2)}
          </p>
        </div>
      </div>
    </div>
  );
}
