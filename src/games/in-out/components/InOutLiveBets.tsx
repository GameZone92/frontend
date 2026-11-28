import { formatMoney } from '../../core';
import { useInOutStore } from '../store/inOutStore';

export function InOutLiveBets() {
  const liveBets = useInOutStore((s) => s.liveBets);
  const onlineCount = useInOutStore((s) => s.onlineCount);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-(--g-success) animate-pulse" />
          <span>{onlineCount} Players Online</span>
        </div>
        <span>Room: Live Global #1</span>
      </div>

      <div className="w-full overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-800 text-slate-400">
            <tr>
              <th className="py-2.5 px-3">Player</th>
              <th className="py-2.5 px-3">Selection</th>
              <th className="py-2.5 px-3 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-mono">
            {liveBets.map((b) => (
              <tr key={b.id} className="hover:bg-slate-850/40 transition-colors">
                <td className="py-2.5 px-3 font-sans font-medium text-slate-300">{b.name}</td>
                <td className="py-2.5 px-3 uppercase font-bold">
                  <span
                    className={
                      b.side === 'in'
                        ? 'text-cyan-400'
                        : b.side === 'out'
                        ? 'text-amber-400'
                        : 'text-purple-400'
                    }
                  >
                    {b.side}
                  </span>
                </td>
                <td className="py-2.5 px-3 text-right text-slate-300">
                  {b.currencySymbol}
                  {formatMoney(b.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
