import { useInOutStore } from '../store/inOutStore';

export function InOutStats() {
  const recentWinners = useInOutStore((s) => s.recentWinners);

  const total = recentWinners.length;
  const inWins = recentWinners.filter((r) => r.winner === 'in').length;
  const outWins = recentWinners.filter((r) => r.winner === 'out').length;

  const inPct = total > 0 ? Math.round((inWins / total) * 100) : 50;
  const outPct = total > 0 ? 100 - inPct : 50;

  const avgCards =
    total > 0
      ? (recentWinners.reduce((sum, r) => sum + r.cardCount, 0) / total).toFixed(1)
      : '0.0';

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-2 text-xs">
      <div className="flex flex-col gap-2 rounded-xl border border-slate-800 bg-slate-900/40 p-4">
        <span className="text-slate-400 font-medium">IN / OUT Distribution</span>
        <div className="flex items-center justify-between font-bold text-sm">
          <span className="text-cyan-400">IN {inPct}%</span>
          <span className="text-amber-400">OUT {outPct}%</span>
        </div>
        <div className="h-2 w-full rounded-full overflow-hidden bg-slate-800 flex">
          <div style={{ width: `${inPct}%` }} className="h-full bg-cyan-400" />
          <div style={{ width: `${outPct}%` }} className="h-full bg-amber-400" />
        </div>
      </div>

      <div className="flex flex-col gap-1 rounded-xl border border-slate-800 bg-slate-900/40 p-4">
        <span className="text-slate-400 font-medium">Average Cards to Match</span>
        <span className="text-2xl font-extrabold text-white">{avgCards}</span>
        <span className="text-[10px] text-slate-500">Based on recent table rounds</span>
      </div>

      <div className="flex flex-col gap-1 rounded-xl border border-slate-800 bg-slate-900/40 p-4">
        <span className="text-slate-400 font-medium">Rounds Tracked</span>
        <span className="text-2xl font-extrabold text-white">{total}</span>
        <span className="text-[10px] text-slate-500">
          {inWins} IN wins · {outWins} OUT wins
        </span>
      </div>
    </div>
  );
}
