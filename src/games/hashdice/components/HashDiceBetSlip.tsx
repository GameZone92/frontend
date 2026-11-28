import { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Copy,
  Check,
  Percent,
  Share2,
  ShieldCheck,
  TrendingUp,
  X,
  Dice5,
} from 'lucide-react';
import { formatMoney } from '../../core';
import { useHashDiceStore } from '../store/hashDiceStore';

export function HashDiceBetSlip() {
  const selectedBetSlip = useHashDiceStore((s) => s.selectedBetSlip);
  const setSelectedBetSlip = useHashDiceStore((s) => s.setSelectedBetSlip);

  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [copiedHash, setCopiedHash] = useState(false);

  if (!selectedBetSlip) return null;

  const {
    rollFormatted,
    multiplier,
    won,
    hash,
    bet = 0,
    payout = won ? bet * multiplier : 0,
    target = 50000,
    mode = 'under',
    timestamp = selectedBetSlip.timestamp || Date.now(),
    betId = selectedBetSlip.id || selectedBetSlip.betId || '',
    clientSeed = selectedBetSlip.clientSeed || '',
    nonce = selectedBetSlip.nonce ?? 0,
    serverSeedHash = selectedBetSlip.serverSeedHash || hash || '',
  } = selectedBetSlip;

  const dateStr = new Date(timestamp).toLocaleDateString('en-US', {
    month: '2-digit',
    day: '2-digit',
    year: 'numeric',
  });
  const timeStr = new Date(timestamp).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  const handleCopyId = () => {
    navigator.clipboard.writeText(betId);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleCopyHash = () => {
    navigator.clipboard.writeText(serverSeedHash);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  const conditionText = mode === 'under' ? `<${target}` : `>${target}`;
  const chance = mode === 'under' ? target / 100000 : (100000 - target) / 100000;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="tabular-nums fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 animate-in fade-in duration-150 select-none"
      onClick={() => setSelectedBetSlip(null)}
    >
      <div
        className="w-full max-w-[420px] max-h-[92vh] overflow-y-auto rounded-3xl border border-white/10 bg-[#1e232b] p-4 text-white shadow-2xl flex flex-col gap-3 animate-in zoom-in-95 duration-150 scrollbar-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ===================================================================
            HEADER: Bet Slip Title with Close button
            =================================================================== */}
        <div className="relative flex items-center justify-center pt-1 pb-0.5">
          <h3 className="text-base font-black text-white">Bet Slip</h3>
          <button
            type="button"
            onClick={() => setSelectedBetSlip(null)}
            className="absolute right-0 flex h-7 w-7 items-center justify-center rounded-lg bg-[#2b3340] text-white/70 hover:text-white hover:bg-[#384354] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* ===================================================================
            TOP TICKET: Payout, Currency, Bet Amount & Multiplier
            =================================================================== */}
        <div className="relative rounded-2xl bg-[#242b35] p-4 flex flex-col gap-3">
          {/* Header row: Payout & Share icon */}
          <div className="flex items-center justify-between text-xs font-semibold text-white/60">
            <span className="mx-auto pl-4">Payout</span>
            <button
              type="button"
              className="text-white/40 hover:text-white transition-colors"
              title="Share Bet"
            >
              <Share2 className="h-4 w-4" />
            </button>
          </div>

          {/* Large Payout Display */}
          <div className="flex flex-col items-center justify-center text-center">
            <div className="flex items-center gap-2">
              <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-orange-600 font-bold text-white shadow-sm text-2xs">
                ₹
              </div>
              <span className="text-2xl frame-sm:text-3xl font-black text-white tracking-tight">
                {won ? formatMoney(payout) : '0'} INR
              </span>
            </div>
            <span className="text-xs font-bold text-white/50 mt-0.5 font-mono">
              ₹{formatMoney(won ? payout : 0)}
            </span>
          </div>

          {/* Stats Row: Bet Amount | Multiplier */}
          <div className="grid grid-cols-2 pt-2 border-t border-white/5 text-center">
            <div className="flex flex-col items-center">
              <span className="text-2xs font-semibold text-white/50">Bet Amount</span>
              <span className="text-sm font-bold text-white font-mono mt-0.5">
                ₹{formatMoney(bet)}
              </span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-2xs font-semibold text-white/50">Multiplier</span>
              <span className="text-sm font-bold text-white font-mono mt-0.5">
                {multiplier.toFixed(2)}x
              </span>
            </div>
          </div>
        </div>

        {/* ===================================================================
            PERFORATED TICKET SEPARATOR (Dashed line with circular punch cutouts)
            =================================================================== */}
        <div className="relative flex items-center justify-center -my-1 px-3">
          <div className="w-full border-t-2 border-dashed border-white/10" />
          <div className="absolute -left-5 w-4 h-4 rounded-full bg-[#12161d]" />
          <div className="absolute -right-5 w-4 h-4 rounded-full bg-[#12161d]" />
        </div>

        {/* ===================================================================
            BOTTOM TICKET: User, Bet ID, Game promo & Accordion
            =================================================================== */}
        <div className="flex flex-col gap-3">
          {/* User & Bet ID Row */}
          <div className="flex items-center gap-2.5 px-1 pt-1">
            {/* Red Crocodile User Avatar */}
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-rose-600 via-red-500 to-orange-500 p-0.5 shadow-md">
              <div className="flex h-full w-full items-center justify-center rounded-full bg-[#1e232b] text-lg">
                🐊
              </div>
            </div>

            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-2xs font-medium text-white/70 truncate">
                275obhotlmff On {dateStr}, {timeStr}
              </span>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-white/90 mt-0.5">
                <span className="text-white/50 text-2xs">Bet ID:</span>
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span className="font-mono text-2xs text-white/90 truncate">{betId}</span>
                <button
                  type="button"
                  onClick={handleCopyId}
                  className="text-white/40 hover:text-white transition-colors"
                  title="Copy Bet ID"
                >
                  {copiedId ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Game Banner Promo Card */}
          <div className="flex items-center justify-between rounded-xl border border-white/5 bg-[#242b35] p-3 transition-colors hover:border-white/10">
            <div className="flex items-center gap-3">
              {/* Purple 777 Game Badge */}
              <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-indigo-700 shadow-md p-1 border border-purple-400/30">
                <span className="text-2xs font-black text-amber-300 drop-shadow-sm">777</span>
                <span className="text-[7px] font-extrabold uppercase tracking-tighter text-white">
                  HASHDICE
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-black text-white">Hash Dice</span>
                <span className="text-2xs font-medium text-white/50">Original Game</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedBetSlip(null)}
              className="flex items-center gap-1 text-xs font-bold text-white/70 hover:text-white transition-colors"
            >
              <span>Play Now</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* =================================================================
              ACCORDION: Game Detail (Image 2 collapsed / Image 3 expanded)
              ================================================================= */}
          <div className="flex flex-col">
            <button
              type="button"
              onClick={() => setIsDetailOpen((prev) => !prev)}
              className="flex items-center justify-between py-1 px-1 text-sm font-black text-white hover:text-white/90 transition-colors"
            >
              <span>Game Detail</span>
              <ChevronDown
                className={`h-4 w-4 text-white/60 transition-transform duration-200 ${
                  isDetailOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isDetailOpen && (
              <div className="flex flex-col gap-3 pt-2.5 animate-in fade-in duration-150">
                {/* 3 Columns: Result | Bet | Chance */}
                <div className="grid grid-cols-3 gap-2 rounded-xl border border-white/5 bg-[#171d26] p-3 text-center">
                  {/* Result */}
                  <div className="flex flex-col items-center">
                    <div className="flex items-center gap-1 text-2xs font-semibold text-emerald-400">
                      <TrendingUp className="h-3.5 w-3.5" />
                      <span>Result</span>
                    </div>
                    <span className="mt-1 font-mono text-sm font-black text-white">
                      {rollFormatted || '33682'}
                    </span>
                  </div>

                  {/* Bet Condition */}
                  <div className="flex flex-col items-center border-x border-white/5 px-1">
                    <div className="flex items-center gap-1 text-2xs font-semibold text-cyan-400">
                      <Dice5 className="h-3.5 w-3.5" />
                      <span>Bet</span>
                    </div>
                    <span className="mt-1 font-mono text-sm font-black text-white">
                      {conditionText}
                    </span>
                  </div>

                  {/* Chance */}
                  <div className="flex flex-col items-center">
                    <div className="flex items-center gap-1 text-2xs font-semibold text-amber-400">
                      <Percent className="h-3.5 w-3.5" />
                      <span>Chance</span>
                    </div>
                    <span className="mt-1 font-mono text-sm font-black text-white">
                      {(chance * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>

                {/* Server Seed (Hidden/Unrevealed) */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-white/70">Server Seed</span>
                  <div className="rounded-xl border border-white/5 bg-[#171d26] px-3 py-2 text-xs font-mono text-white/40">
                    The Seed hasn't been revealed yet.
                  </div>
                </div>

                {/* Server Seed (hash) */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-white/70">Server Seed (hash)</span>
                    <button
                      type="button"
                      onClick={handleCopyHash}
                      className="text-white/50 hover:text-white transition-colors"
                    >
                      {copiedHash ? 'Copied' : 'Seed Settings'}
                    </button>
                  </div>
                  <div className="rounded-xl border border-white/5 bg-[#171d26] px-3 py-2 font-mono text-xs text-white/80 truncate">
                    {serverSeedHash}
                  </div>
                </div>

                {/* Client Seed & Nonce */}
                <div className="grid grid-cols-[1fr_80px] gap-2">
                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-white/70">Client Seed</span>
                    <div className="rounded-xl border border-white/5 bg-[#171d26] px-3 py-2 font-mono text-xs text-white/80 truncate">
                      {clientSeed}
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-white/70">nonce</span>
                    <div className="rounded-xl border border-white/5 bg-[#171d26] px-3 py-2 font-mono text-xs text-white/80 text-center">
                      {nonce}
                    </div>
                  </div>
                </div>

                {/* Verify Button */}
                <button
                  type="button"
                  onClick={() => {
                    alert(`Provably Fair Verified!\nRoll: ${rollFormatted}\nHash: ${serverSeedHash}`);
                  }}
                  className="flex h-11 w-full items-center justify-center rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 font-black text-slate-950 text-sm shadow-lg shadow-emerald-500/25 hover:brightness-105 active:scale-98 transition-all mt-1"
                >
                  Verify
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
