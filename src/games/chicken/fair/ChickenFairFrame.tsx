import { useEffect, useRef } from 'react';
import {
  Trophy,
  MapPin,
  CheckCircle2,
} from 'lucide-react';
import { formatMoney, formatMultiplier, type FairFrameProps } from '../../core';
import type { ChickenFairResult } from './index';
import { getPreset } from '../utils/chicken';

const CAR_COLOR_PALETTE: Record<
  string,
  { hex: string; bg: string; border: string; text: string; label: string }
> = {
  red: {
    hex: '#f43f5e',
    bg: 'bg-rose-500/10',
    border: 'border-rose-500/25',
    text: 'text-rose-400',
    label: 'Red Car',
  },
  yellow: {
    hex: '#eab308',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/25',
    text: 'text-amber-300',
    label: 'Yellow Car',
  },
  blue: {
    hex: '#38bdf8',
    bg: 'bg-sky-500/10',
    border: 'border-sky-500/25',
    text: 'text-sky-400',
    label: 'Blue Car',
  },
  purple: {
    hex: '#c084fc',
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/25',
    text: 'text-purple-300',
    label: 'Purple Car',
  },
};

function ChickenSprite({ mood, size = 32 }: { mood: 'happy' | 'busted' | 'idle'; size?: number }) {
  if (mood === 'busted') {
    return (
      <svg
        viewBox="0 0 88 72"
        style={{ width: size, height: (size * 72) / 88 }}
        className="drop-shadow-md select-none pointer-events-none"
      >
        <path d="M56 4l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z" fill="#facc15" stroke="#ca8a04" strokeWidth="0.4" />
        <path d="M66 2l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.2-2.4 1.2.5-2.6-1.9-1.8 2.6-.4z" fill="#fde047" stroke="#eab308" strokeWidth="0.4" />
        <path d="M75 5l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z" fill="#fbbf24" stroke="#d97706" strokeWidth="0.4" />
        <path d="M50 8 C48 5 50 3 52 5 C53 7 51 9 50 8 Z" fill="#38bdf8" />
        <path d="M84 10 C86 7 88 8 87 11 C86 13 83 12 84 10 Z" fill="#38bdf8" />
        <path fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1" d="M27 46C11 47 4 39 7 30c7 5 13 4 17-2-10-2-13-9-9-16 8 7 16 8 23 4Z" />
        <path fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" d="M27 23c11-11 34-9 45 3 8 9 6 27-4 34-12 9-39 7-48-5-6-8-2-23 7-32Z" />
        <path fill="none" stroke="#e99b08" strokeWidth="2.4" strokeLinecap="round" d="M37 60v8m-5 1h10" />
        <rect x="53" y="57" width="12" height="12" rx="2.5" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
        <rect x="57.5" y="59.5" width="3" height="6" rx="0.5" fill="#38bdf8" />
        <rect x="56" y="61" width="6" height="3" rx="0.5" fill="#38bdf8" />
        <path d="M56 70v3m3-3v3m3-3v3" stroke="#e99b08" strokeWidth="1.6" strokeLinecap="round" />
        <path fill="#eef2f4" stroke="#dce3e7" strokeWidth="1.4" d="M22 35c6-9 22-8 29 1-4 13-17 19-28 12-5-3-5-8-1-13Z" />
        <rect x="36" y="40" width="8" height="3.5" rx="1" fill="#fef08a" stroke="#ca8a04" strokeWidth="0.5" transform="rotate(-15 36 40)" />
        <path fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" d="M57 9c12-1 22 8 21 21-1 9-8 15-18 14-11-1-17-9-15-19 1-8 5-13 12-16Z" />
        <path fill="#e11d48" d="M54 11c-3-5 0-10 5-8 2-4 8-3 8 2 5-2 8 4 4 8Z" />
        <path d="M55 14 C61 11 69 12 75 17 L73 21 C67 16 59 15 54 18 Z" fill="#f8fafc" stroke="#94a3b8" strokeWidth="0.9" />
        <circle cx="60" cy="12.5" r="2" fill="#f8fafc" stroke="#94a3b8" strokeWidth="0.8" />
        <path fill="#e11d48" d="M68 40c5 2 5 9 0 12-5-2-7-8-3-12Z" />
        <ellipse cx="77" cy="27" rx="5" ry="4.5" fill="#881337" />
        <path fill="#ffc21c" stroke="#e99b08" strokeWidth="1.4" strokeLinejoin="round" d="M74 23 l13 -4 -7 8 Z" />
        <path fill="#ffc21c" stroke="#e99b08" strokeWidth="1.4" strokeLinejoin="round" d="M73 29 l10 7 -7 -1 Z" />
        <path d="M74 27 Q80 25 81 30 Q78 33 75 29" fill="#f43f5e" stroke="#e11d48" strokeWidth="0.8" />
        <ellipse cx="61" cy="18" rx="6.5" ry="7.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
        <circle cx="62" cy="19" r="2.2" fill="#0f172a" />
        <circle cx="63" cy="18" r="0.7" fill="#ffffff" />
        <ellipse cx="71" cy="18.5" rx="7.5" ry="8.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
        <circle cx="72" cy="19.5" r="2.4" fill="#0f172a" />
        <circle cx="73" cy="18.5" r="0.8" fill="#ffffff" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 88 72" style={{ width: size, height: (size * 72) / 88 }} className="drop-shadow-sm select-none pointer-events-none">
      <path fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" d="M27 46C11 47 4 39 7 30c7 5 13 4 17-2-10-2-13-9-9-16 8 7 16 8 23 4Z" />
      <path fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" d="M27 23c11-11 34-9 45 3 8 9 6 27-4 34-12 9-39 7-48-5-6-8-2-23 7-32Z" />
      <path fill="#eef2f4" stroke="#dce3e7" strokeWidth="1.5" d="M25 38c8-8 24-7 31 2-4 13-18 18-29 11-5-3-6-9-2-13Z" />
      <path fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" d="M57 9c12-1 22 8 21 21-1 9-8 15-18 14-11-1-17-9-15-19 1-8 5-13 12-16Z" />
      <path fill="#f31f4b" d="M54 11c-3-5 0-10 5-8 2-4 8-3 8 2 5-2 8 4 4 8Z" />
      <path fill="#ffc21c" stroke="#e99b08" strokeWidth="1.5" d="m76 24 11 6-11 5Z" />
      <path fill="#f31f4b" d="M68 39c5 2 5 9 0 12-5-2-7-8-3-12Z" />
      <circle fill="#0f172a" cx="67" cy="21" r="3.4" />
      <circle fill="#ffffff" cx="68" cy="20" r="1" />
      <path fill="none" stroke="#e99b08" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" d="M39 61v7m-6 1h12M59 61v7m-6 1h12" />
    </svg>
  );
}

function CarTopView({ color }: { color?: string }) {
  const palette = (color && CAR_COLOR_PALETTE[color]) || CAR_COLOR_PALETTE.red;
  return (
    <svg viewBox="0 0 34 56" className="w-6 h-10 drop-shadow-sm select-none pointer-events-none">
      <rect x="2" y="2" width="30" height="52" rx="7" fill="rgba(0,0,0,0.35)" />
      <rect x="3" y="1" width="28" height="50" rx="6" fill={palette.hex} />
      <rect x="6" y="14" width="22" height="22" rx="4" fill="rgba(255,255,255,0.22)" />
      <rect x="7" y="10" width="20" height="6" rx="2" fill="#0f172a" />
      <rect x="7" y="34" width="20" height="5" rx="2" fill="#0f172a" />
      <circle cx="7" cy="3" r="2.5" fill="#fef08a" />
      <circle cx="27" cy="3" r="2.5" fill="#fef08a" />
      <rect x="5" y="49" width="4" height="2" rx="0.5" fill="#991b1b" />
      <rect x="25" y="49" width="4" height="2" rx="0.5" fill="#991b1b" />
    </svg>
  );
}

export function ChickenFairFrame({ snapshot }: FairFrameProps<ChickenFairResult>) {
  const { difficulty, lanes = [], lanesCleared = 0, detonatedAt } = snapshot.result;
  const preset = getPreset(difficulty);
  const totalLanes = preset.lanes;
  const isBusted = detonatedAt != null;
  const isFullJackpot = !isBusted && lanesCleared >= totalLanes;

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!scrollRef.current) return;
    const targetIdx = isBusted ? detonatedAt ?? 0 : Math.max(0, lanesCleared - 1);
    const laneWidth = 74;
    const scrollTarget = Math.max(0, targetIdx * laneWidth - 110);
    scrollRef.current.scrollTo({ left: scrollTarget, behavior: 'smooth' });
  }, [detonatedAt, lanesCleared, isBusted]);

  const finalMult = isBusted
    ? 0
    : lanesCleared > 0
      ? preset.multipliers[Math.min(lanesCleared - 1, preset.multipliers.length - 1)] ?? 1.0
      : 1.0;

  const cashoutAmount = !isBusted && lanesCleared > 0
    ? (Number(snapshot.payout) > 0 ? Number(snapshot.payout) : Number(snapshot.bet) * finalMult)
    : 0;

  return (
    <div className="flex w-full max-w-[540px] flex-col gap-3.5 select-none">
      {/* 1. HERO RESULT BANNER - Refined High-End Casino Palette */}
      <div
        className={`relative overflow-hidden rounded-2xl border p-4 shadow-lg transition-all ${isBusted
          ? 'border-rose-500/25 bg-gradient-to-r from-rose-950/30 via-[#1e1518] to-[#15171d]'
          : isFullJackpot
            ? 'border-amber-400/30 bg-gradient-to-r from-amber-950/30 via-[#1f1a14] to-[#15171d]'
            : lanesCleared > 0
              ? 'border-emerald-500/25 bg-gradient-to-r from-emerald-950/30 via-[#141f18] to-[#15171d]'
              : 'border-white/10 bg-[#15181f]'
          }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {/* Avatar Frame with Balanced Accent */}
            <div
              className={`flex size-12 shrink-0 items-center justify-center rounded-xl border ${isBusted
                ? 'border-rose-500/30 bg-rose-500/10 text-rose-400'
                : isFullJackpot
                  ? 'border-amber-400/30 bg-amber-400/10 text-amber-300'
                  : lanesCleared > 0
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                    : 'border-white/15 bg-white/5 text-slate-300'
                }`}
            >
              {isBusted ? (
                <ChickenSprite mood="busted" size={32} />
              ) : (
                <ChickenSprite mood="happy" size={32} />
              )}
            </div>

            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-200">
                  {preset.label}
                </span>
                <span className="text-[11px] text-slate-400">{preset.riskLabel}</span>
              </div>
              <h3 className="text-sm font-bold text-white mt-1">
                {isBusted
                  ? `Collision on Lane #${(detonatedAt ?? 0) + 1}`
                  : isFullJackpot
                    ? 'All Lanes Cleared!'
                    : lanesCleared > 0
                      ? `Cashed Out at Lane #${lanesCleared}`
                      : `Road Configuration Verified`}
              </h3>
            </div>
          </div>

          {/* Outcome Multiplier */}
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              {isBusted ? 'Outcome' : 'Multiplier'}
            </span>
            <div
              className={`font-mono text-base font-extrabold tabular-nums tracking-tight ${isBusted
                ? 'text-rose-400'
                : isFullJackpot
                  ? 'text-amber-300'
                  : lanesCleared > 0
                    ? 'text-emerald-400'
                    : 'text-slate-200'
                }`}
            >
              {isBusted ? '0.00x (Loss)' : cashoutAmount > 0 ? `+$${formatMoney(cashoutAmount)} (${formatMultiplier(finalMult)})` : `${formatMultiplier(finalMult)} (Win)`}
            </div>
          </div>
        </div>

        {/* Road Progress Bar */}
        <div className="mt-3.5 flex flex-col gap-1.5">
          <div className="flex justify-between text-[11px] font-medium text-slate-400">
            <span className="flex items-center gap-1.5 text-slate-300">
              <MapPin className="size-3 text-slate-400" />
              Road Progress
            </span>
            <span className="font-mono text-slate-300">
              {lanesCleared} / {totalLanes} Lanes
            </span>
          </div>
          <div className="relative h-2 w-full overflow-hidden rounded-full bg-slate-900/90 border border-white/10">
            <div
              className={`h-full transition-all duration-500 rounded-full ${isBusted
                ? 'bg-gradient-to-r from-rose-600 to-rose-400'
                : isFullJackpot
                  ? 'bg-gradient-to-r from-amber-500 to-yellow-300'
                  : 'bg-gradient-to-r from-emerald-600 to-emerald-400'
                }`}
              style={{
                width: `${Math.min(100, Math.max(4, (lanesCleared / totalLanes) * 100))}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* 2. ROAD TRACK VISUALIZER */}
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#161a22] shadow-xl">
        {/* Top Asphalt Curb: Clean Textured Rumble Strip */}
        <div
          className="h-2 w-full border-b border-white/5"
          style={{
            background:
              'repeating-linear-gradient(90deg, #2b313d 0px, #2b313d 12px, #181c24 12px, #181c24 24px)',
          }}
        />

        {/* Scrollable Asphalt Road */}
        <div
          ref={scrollRef}
          className="flex overflow-x-auto overflow-y-hidden py-3 px-2 scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent"
          style={{ minHeight: '190px', background: '#1c212b' }}
        >
          {/* Start Sidewalk */}
          <div className="flex w-16 shrink-0 flex-col items-center justify-center rounded-l-xl border-r border-dashed border-white/15 bg-[#141820] px-2 text-center shadow-inner">
            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400">
              START
            </span>
            {lanesCleared === 0 && !isBusted && (
              <div className="mt-2 scale-90">
                <ChickenSprite mood="idle" size={28} />
              </div>
            )}
          </div>

          {/* Road Lanes Track */}
          {lanes.map((lane, idx) => {
            const isCleared = !lane.isHazard && idx < lanesCleared;
            const isBustLane = idx === detonatedAt;
            const isCashoutLane = !isBusted && lanesCleared > 0 && idx === lanesCleared - 1;
            const isChickenHere = isBustLane || isCashoutLane;
            const carPalette =
              (lane.carColor && CAR_COLOR_PALETTE[lane.carColor]) || CAR_COLOR_PALETTE.red;

            return (
              <div
                key={idx}
                className={`relative flex w-[74px] shrink-0 flex-col items-center justify-between border-r border-dashed border-white/10 px-1 py-1 transition ${isBustLane
                  ? 'bg-rose-950/25'
                  : isCashoutLane
                    ? 'bg-emerald-950/40 ring-1 ring-inset ring-emerald-500/40'
                    : isCleared
                      ? 'bg-emerald-950/20'
                      : 'bg-[#1c212b]'
                  }`}
              >
                {/* Lane Header: # & Multiplier */}
                <div className="flex flex-col items-center gap-0.5 z-10">
                  <span className="font-mono text-[10px] font-semibold text-slate-400">
                    #{idx + 1}
                  </span>
                  <span
                    className={`font-mono text-[11px] font-bold tabular-nums rounded px-1.5 py-0.5 ${isCleared
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : isBustLane
                        ? 'bg-rose-500/25 text-rose-300 border border-rose-500/40'
                        : 'bg-slate-800/80 text-slate-300 border border-white/5'
                      }`}
                  >
                    {formatMultiplier(lane.multiplier)}
                  </span>
                </div>

                {/* Middle Action Area */}
                <div className="relative flex flex-col items-center justify-center my-auto min-h-[70px] z-10">
                  {/* Busted Lane: Vehicle On Top of Chicken with Splat Impact */}
                  {isBustLane ? (
                    <div className="flex flex-col items-center">
                      <div className="scale-90">
                        <CarTopView color={lane.carColor} />
                      </div>
                      <div className="relative -mt-3 z-20">
                        <ChickenSprite mood="busted" size={30} />
                        <span className="absolute -top-2 -right-3 rounded bg-rose-600 px-1 py-0.5 text-[8px] font-black text-white shadow">
                          CRASH!
                        </span>
                      </div>
                    </div>
                  ) : lane.isHazard ? (
                    /* Hazard Lane with Oncoming Car */
                    <div className="flex flex-col items-center gap-1">
                      <CarTopView color={lane.carColor} />
                      <span
                        className={`rounded px-1 text-[8px] font-bold uppercase ${carPalette.bg} ${carPalette.text} border ${carPalette.border}`}
                      >
                        {lane.carColor}
                      </span>
                    </div>
                  ) : isChickenHere ? (
                    /* Current Chicken on Safe Lane */
                    <div className="flex flex-col items-center gap-1">
                      <div className="animate-bounce">
                        <ChickenSprite mood="happy" size={30} />
                      </div>
                      {isCashoutLane && cashoutAmount > 0 ? (
                        <span className="rounded bg-emerald-500/25 border border-emerald-400/50 px-1.5 py-0.5 font-mono text-[9px] font-black text-emerald-300 tabular-nums shadow-sm whitespace-nowrap">
                          +${formatMoney(cashoutAmount)}
                        </span>
                      ) : (
                        <div className="size-4 rounded-full bg-emerald-400/20 border border-emerald-400/60 flex items-center justify-center">
                          <CheckCircle2 className="size-3 text-emerald-400" />
                        </div>
                      )}
                    </div>
                  ) : isCleared ? (
                    /* Cleared Safe Lane (Coin Collected) */
                    <div className="flex flex-col items-center justify-center gap-1">
                      <div className="flex size-6 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-500/15 text-emerald-400">
                        <CheckCircle2 className="size-3.5" />
                      </div>
                      <span className="text-[9px] font-bold text-emerald-400/90">SAFE</span>
                    </div>
                  ) : (
                    /* Future Safe Lane */
                    <div className="flex flex-col items-center justify-center opacity-30">
                      <div className="size-5 rounded-full border border-white/20 bg-white/5 flex items-center justify-center">
                        <span className="text-[9px] text-slate-300 font-mono">$</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Lane Footer: Win Chance */}
                <div className="text-[9px] font-mono text-slate-400 pb-0.5">
                  {preset.winChances[idx]}%
                </div>
              </div>
            );
          })}

          {/* Finish Line */}
          <div className="flex w-16 shrink-0 flex-col items-center justify-center rounded-r-xl border-l border-emerald-500/40 bg-[#131d16] px-2 text-center shadow-inner">
            <Trophy className="size-5 text-amber-400 mb-1" />
            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-300">
              FINISH
            </span>
            {isFullJackpot && (
              <div className="mt-1 animate-bounce">
                <ChickenSprite mood="happy" size={26} />
              </div>
            )}
          </div>
        </div>

        {/* Bottom Asphalt Curb: Clean Textured Rumble Strip */}
        <div
          className="h-2 w-full border-t border-white/5"
          style={{
            background:
              'repeating-linear-gradient(90deg, #2b313d 0px, #2b313d 12px, #181c24 12px, #181c24 24px)',
          }}
        />
      </div>

      {/* 3. FOOTER NOTE */}
      <div className="flex items-center justify-between px-1 text-[11px] text-slate-400">
        <span>Deterministic float derivation</span>
        <span>
          RTP 98.00% · {totalLanes} lanes · max {preset.maxMultiplier.toLocaleString()}x
        </span>
      </div>
    </div>
  );
}
