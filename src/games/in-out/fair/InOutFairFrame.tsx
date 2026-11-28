import type { FairFrameProps } from '../../core/fair';
import { InOutCardFace } from '../components/InOutCard';
import type { InOutFairResult } from './index';
import { IN_OUT_MULTIPLIERS, BET_LABELS, getRangeCategory } from '../utils/inOut';
import type { InOutBetKey } from '../types';

export function InOutFairFrame({ snapshot }: FairFrameProps<InOutFairResult>) {
  const {
    jokerCard,
    matchingCard,
    winningSide,
    totalCardsDealt,
    firstCardMatched = totalCardsDealt === 1,
    rangeWon = getRangeCategory(totalCardsDealt),
    jokerColor = jokerCard.suit === 'hearts' || jokerCard.suit === 'diamonds' ? 'red' : 'black',
    wonBets,
  } = snapshot.result;

  // Round winning outcome keys:
  // 1. Main side (in/out)
  // 2. 1st Card match (if firstCardMatched)
  // 3. Range category (1-5, 6-10, 11-15, 16-25, 26+)
  // 4. Joker Color (red/black)
  const roundWinningKeys: { key: InOutBetKey; label: string; multiplier: number; isMain?: boolean }[] = [
    {
      key: winningSide,
      label: winningSide === 'in' ? 'Inside (IN)' : 'Outside (OUT)',
      multiplier: IN_OUT_MULTIPLIERS[winningSide],
      isMain: true,
    },
    ...(firstCardMatched
      ? [
          {
            key: 'first-card' as InOutBetKey,
            label: '1st Card Match',
            multiplier: IN_OUT_MULTIPLIERS['first-card'],
          },
        ]
      : []),
    {
      key: `range-${rangeWon}` as InOutBetKey,
      label: `${BET_LABELS[`range-${rangeWon}` as InOutBetKey]} (${totalCardsDealt} cards)`,
      multiplier: IN_OUT_MULTIPLIERS[`range-${rangeWon}` as InOutBetKey],
    },
    {
      key: `color-${jokerColor}` as InOutBetKey,
      label: jokerColor === 'red' ? 'Red Joker ♥♦' : 'Black Joker ♠♣',
      multiplier: IN_OUT_MULTIPLIERS[`color-${jokerColor}` as InOutBetKey],
    },
  ];

  return (
    <div className="flex flex-col items-center gap-5 py-4 text-center w-full max-w-sm mx-auto">
      {/* Target Joker & Matching Card */}
      <div className="flex items-center justify-center gap-5">
        <div className="flex flex-col items-center gap-1.5">
          <span className="text-[10px] font-bold tracking-wider uppercase text-slate-400">
            Target Joker
          </span>
          <InOutCardFace rank={jokerCard.rank} suit={jokerCard.suit} size="md" state="highlight" />
        </div>

        <div className="flex flex-col items-center gap-1 px-1">
          <span className="text-[10px] font-extrabold uppercase text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-full">
            MATCH!
          </span>
          <span className="text-lg text-slate-500">➔</span>
        </div>

        <div className="flex flex-col items-center gap-1.5">
          <span className="text-[10px] font-bold tracking-wider uppercase text-slate-400">
            Matching Card
          </span>
          <InOutCardFace rank={matchingCard.rank} suit={matchingCard.suit} size="md" state="win" />
        </div>
      </div>

      {/* Main Stats Box */}
      <div className="grid grid-cols-2 gap-3 w-full rounded-xl border border-slate-700/60 bg-slate-900/60 p-3">
        <div className="flex flex-col items-center gap-0.5">
          <span className="text-[11px] font-semibold text-slate-400">Winning Side</span>
          <span
            className={`text-base font-black uppercase ${
              winningSide === 'in' ? 'text-emerald-400' : 'text-amber-400'
            }`}
          >
            {winningSide.toUpperCase()} ({IN_OUT_MULTIPLIERS[winningSide]}×)
          </span>
        </div>
        <div className="flex flex-col items-center gap-0.5">
          <span className="text-[11px] font-semibold text-slate-400">Cards Dealt</span>
          <span className="text-base font-black text-white">{totalCardsDealt} Total</span>
        </div>
      </div>

      {/* Winning Side Bets (Secondary Wins) Section */}
      <div className="flex flex-col gap-2 w-full rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3 text-left">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
            Winning Side Bets (Secondary Wins)
          </span>
          <span className="text-[10px] text-slate-400 font-medium">Round Outcomes</span>
        </div>

        <div className="flex flex-col gap-1.5 mt-1">
          {roundWinningKeys.map((item) => {
            const playerBet = wonBets?.find((b) => b.key === item.key);
            return (
              <div
                key={item.key}
                className="flex items-center justify-between rounded-lg border border-slate-700/60 bg-slate-800/80 px-2.5 py-1.5 text-xs"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`size-2 rounded-full ${
                      item.isMain ? 'bg-cyan-400' : 'bg-emerald-400'
                    }`}
                  />
                  <span className="font-bold text-white">{item.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-emerald-400">
                    {item.multiplier.toFixed(2)}×
                  </span>
                  {playerBet && playerBet.won > 0 && (
                    <span className="rounded bg-emerald-500/20 border border-emerald-400/40 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-300">
                      +${playerBet.won.toFixed(2)}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
