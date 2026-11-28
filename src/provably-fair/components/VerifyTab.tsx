import { useEffect, useState } from 'react';
import { SearchCheck, CheckCircle2, AlertTriangle, Key, Hash, FileCheck } from 'lucide-react';
import { Card, Input } from '@shared/components/ui';
import { OptionsList } from '@shared/components/ui/OptionsList';
import { SectionHeading } from '@/landing/components/SectionHeading';
import {
  FAIR_GAMES,
  computeResult,
  isFairGame,
  sha256Hex,
  type FairGame,
  type FairResult,
  type GameParams,
} from '../lib/fairness';
import { ProvablyFairAPI, type VerificationResponse } from '../services/provablyFairApi';
import { useFairRoundStore } from '@/games/core/fair/roundStore';
import { GameResult } from './GameResult';

const GAME_OPTIONS = FAIR_GAMES.map((g) => ({ value: g.id, label: g.label }));

/** Seeds and game can be deep-linked: `?game=dice&seed=…&hash=…&nonce=…`. */
function initialFromQuery() {
  const query = new URLSearchParams(window.location.search);
  const game = query.get('game')?.toLowerCase() ?? '';
  const hashParam = query.get('hash') ?? '';
  const seedParam = query.get('seed') ?? query.get('clientSeed') ?? '';
  const explicitServerSeed = query.get('serverSeed');
  const explicitServerSeedHash = query.get('serverSeedHash');
  const serverSeedParam = explicitServerSeed ?? (hashParam.length === 64 && !explicitServerSeedHash ? hashParam : '');
  const serverSeedHashParam = explicitServerSeedHash ?? (hashParam && hashParam !== serverSeedParam ? hashParam : '');
  const nonceParam = query.get('nonce') ?? '1';
  const minesParam = Number(query.get('mines') ?? query.get('minesCount') ?? query.get('mineCount') ?? 3);
  const moleCountParam = Number(query.get('moles') ?? query.get('moleCount') ?? 4);
  const revealedParam = query.get('revealed');
  const detonatedAtParam = query.get('detonatedAt');
  const multiplierParam = query.get('multiplier');
  const targetParam = query.get('target');
  const modeParam = query.get('mode');
  const segmentsParam = Number(query.get('segments') ?? query.get('wheelSegments') ?? 10);
  const plinkoRowsParam = Number(query.get('plinkoRows') ?? query.get('rows') ?? 16);
  const riskParam = (query.get('risk') ?? 'medium') as 'low' | 'medium' | 'high';
  const difficultyParam = (query.get('difficulty') ?? 'easy').toLowerCase();

  return {
    game: isFairGame(game) ? game : ('dice' as FairGame),
    clientSeed: seedParam,
    serverSeed: serverSeedParam,
    serverSeedHash: serverSeedHashParam,
    nonce: nonceParam,
    mines: Number.isFinite(minesParam) && minesParam >= 1 && minesParam <= 24 ? minesParam : 3,
    moleCount: Number.isFinite(moleCountParam) && moleCountParam >= 1 && moleCountParam <= 6 ? moleCountParam : 4,
    plinkoRows: Number.isFinite(plinkoRowsParam) && plinkoRowsParam >= 8 && plinkoRowsParam <= 16 ? plinkoRowsParam : 16,
    difficulty: difficultyParam || 'medium',
    target: targetParam ? Number(targetParam) : 50,
    mode: modeParam === 'over' ? ('over' as const) : ('under' as const),
    wheelSegments: Number.isFinite(segmentsParam) && segmentsParam > 0 ? segmentsParam : 10,
    risk: riskParam,
    revealed:
      revealedParam && revealedParam.trim() !== ''
        ? revealedParam.split(',').map(Number).filter((n) => Number.isFinite(n))
        : undefined,
    detonatedAt:
      detonatedAtParam !== null && detonatedAtParam !== ''
        ? Number(detonatedAtParam)
        : undefined,
    multiplier:
      multiplierParam !== null && multiplierParam !== ''
        ? Number(multiplierParam)
        : undefined,
  };
}

export function VerifyTab() {
  const [initial] = useState(initialFromQuery);
  const [game, setGame] = useState<FairGame>(initial.game);
  const [clientSeed, setClientSeed] = useState(initial.clientSeed);
  const [serverSeed, setServerSeed] = useState(initial.serverSeed);
  const [serverSeedHash, setServerSeedHash] = useState(initial.serverSeedHash);
  const [nonce, setNonce] = useState(initial.nonce);
  const [isVerifyingRound, setIsVerifyingRound] = useState(false);
  const [isGameOpen, setIsGameOpen] = useState(false);
  const [params, setParams] = useState<GameParams>({
    mines: initial.mines,
    moleCount: initial.moleCount || 4,
    plinkoRows: initial.plinkoRows || 16,
    wheelSegments: initial.wheelSegments ?? 10,
    difficulty: initial.difficulty || 'medium',
    spinsCount: 1,
  });

  const [roundDetails, setRoundDetails] = useState<{
    revealed?: number[];
    detonatedAt?: number | null;
    multiplier?: number;
    target?: number;
    mode?: 'under' | 'over';
    segments?: number;
    rows?: number;
    risk?: 'low' | 'medium' | 'high';
    segment?: number;
    isWon?: boolean;
    roll?: number;
    difficulty?: string;
    currentRound?: number;
    totalRounds?: number;
    rounds?: any[];
    towerLayout?: number[][];
    bullets?: number;
    shooters?: ('player' | 'enemy')[];
    trail?: any[];
    currentCard?: any;
    betAmount?: number;
    payout?: number;
    status?: string;
    selectedIndices?: number[];
    allMultipliers?: number[];
    revealedMultipliers?: number[];
    houseEdge?: number;
    spinsCount?: number;
    levels?: any;
    symbol?: string;
  } | undefined>(
    initial.revealed !== undefined || initial.detonatedAt !== undefined || initial.target !== undefined || initial.multiplier !== undefined
      ? {
        revealed: initial.revealed,
        detonatedAt: initial.detonatedAt,
        multiplier: initial.multiplier,
        target: initial.target,
        mode: initial.mode,
        segments: initial.wheelSegments,
        risk: initial.risk,
      }
      : undefined
  );

  const [computed, setComputed] = useState<FairResult | null>(null);
  const [calculatedHash, setCalculatedHash] = useState<string>('');
  const [apiVerification, setApiVerification] = useState<VerificationResponse | null>(null);

  useEffect(() => {
    const syncFromUrl = () => {
      const q = initialFromQuery();
      if (q.game) setGame(q.game);
      if (q.clientSeed) setClientSeed(q.clientSeed);
      if (q.serverSeed) setServerSeed(q.serverSeed);
      if (q.serverSeedHash) setServerSeedHash(q.serverSeedHash);
      if (q.nonce !== undefined && q.nonce !== '') setNonce(q.nonce);
      if (q.mines) setParams((p) => ({ ...p, mines: q.mines }));
      if (q.wheelSegments) setParams((p) => ({ ...p, wheelSegments: q.wheelSegments }));
      if (q.difficulty) setParams((p) => ({ ...p, difficulty: q.difficulty }));
      if (q.revealed !== undefined || q.detonatedAt !== undefined || q.multiplier !== undefined) {
        setRoundDetails({
          revealed: q.revealed,
          detonatedAt: q.detonatedAt,
          multiplier: q.multiplier,
          segments: q.wheelSegments,
          risk: q.risk,
          difficulty: q.difficulty,
        });
      }
    };

    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
    };
  }, []);

  const cleanClientSeed = clientSeed.trim().replace(/^['"]|['"]$/g, '');
  const cleanServerSeed = serverSeed.trim().replace(/^['"]|['"]$/g, '');
  const cleanServerSeedHash = serverSeedHash.trim().replace(/^['"]|['"]$/g, '');
  const ready = cleanClientSeed !== '' && cleanServerSeed !== '';

  // Calculate SHA-256 of serverSeed locally
  useEffect(() => {
    if (!cleanServerSeed) {
      setCalculatedHash('');
      return;
    }
    let cancelled = false;
    sha256Hex(cleanServerSeed).then((hash) => {
      if (!cancelled) setCalculatedHash(hash);
    }).catch(() => {
      if (!cancelled) setCalculatedHash('');
    });
    return () => {
      cancelled = true;
    };
  }, [cleanServerSeed]);

  // Compute game outcome deterministically locally ONLY when a verified round was found
  useEffect(() => {
    if (!ready || !roundDetails) {
      setComputed(null);
      return;
    }
    let cancelled = false;
    computeResult(
      game,
      {
        clientSeed: cleanClientSeed,
        serverSeed: cleanServerSeed,
        nonce: Number(nonce) || 0,
        options: {
          difficulty: roundDetails?.difficulty || params.difficulty,
          rows: roundDetails?.rows ?? params.plinkoRows,
          risk: roundDetails?.risk,
          bullets: roundDetails?.bullets,
          shooters: roundDetails?.shooters,
          bets: (roundDetails as any)?.bets,
          moleCount: (roundDetails as any)?.moleCount || (roundDetails as any)?.result?.moleCount || params.moleCount,
          spinsCount: roundDetails?.spinsCount || params.spinsCount,
        },
      },
      {
        ...params,
        difficulty: roundDetails?.difficulty || params.difficulty,
        plinkoRows: roundDetails?.rows ?? params.plinkoRows,
        spinsCount: roundDetails?.spinsCount || params.spinsCount,
      },
    )
      .then((r) => {
        if (!cancelled) setComputed(r);
      })
      .catch(() => {
        if (!cancelled) setComputed(null);
      });
    return () => {
      cancelled = true;
    };
  }, [ready, game, cleanClientSeed, cleanServerSeed, nonce, params, roundDetails]);

  // Reset roundDetails on input changes so stale round details don't bleed into new calculations
  useEffect(() => {
    setRoundDetails(undefined);
  }, [game, clientSeed, serverSeed, nonce]);

  // Check local demo rounds in store
  useEffect(() => {
    if (!ready) return;
    try {
      const localRounds = Object.values(useFairRoundStore.getState().rounds);
      const n = Number(nonce) || 0;
      const match = localRounds.find((r) => {
        if (r.gameId !== game) return false;
        const s = r.seeds;
        if (!s) return false;
        return (
          s.clientSeed.trim() === clientSeed.trim() &&
          Number(s.nonce) === n &&
          (!serverSeed.trim() || s.serverSeed === serverSeed.trim() || (s.serverSeedHash && calculatedHash === s.serverSeedHash))
        );
      });
      if (match) {
        const res = match.result as any;
        setRoundDetails({
          ...res,
          multiplier: match.multiplier,
          isWon: match.outcome === 'win',
          bet: match.bet,
          betAmount: match.bet,
          payout: match.payout,
          status: match.complete ? 'COMPLETED' : 'ACTIVE',
          outcome: res?.outcome ?? match.outcome,
          bets: res?.bets,
          playerHand: res?.playerHand,
          bankerHand: res?.bankerHand,
          playerPoints: res?.playerPoints,
          bankerPoints: res?.bankerPoints,
          initialPlayerHand: res?.initialPlayerHand ?? res?.playerHand,
          finalPlayerHand: res?.finalPlayerHand ?? res?.playerHand,
          initialDealerHand: res?.initialDealerHand ?? res?.dealerHand,
          finalDealerHand: res?.finalDealerHand ?? res?.dealerHand,
          doubled: res?.doubled,
          initialHand: res?.initialHand,
          finalHand: res?.finalHand,
          holds: res?.holds,
          handRank: res?.handRank,
          drawnNumbers: res?.drawnNumbers ?? res?.drawn,
          picks: res?.picks,
          hits: res?.hits,
          winningNumber: res?.winningNumber,
          winningSelection: res?.winningSelection,
          winSymbol: res?.winSymbol,
          cells: res?.cells,
          flips: res?.flips,
          segment: res?.segment,
          segments: res?.segments ?? 10,
          risk: res?.risk ?? 'medium',
          target: res?.target,
          revealed: res?.revealed,
          detonatedAt: res?.detonatedAt,
          moleCount: res?.moleCount,
          streak: res?.streak,
          pickedHole: res?.pickedHole,
          moleHoles: res?.moleHoles,
          steps: res?.steps,
          selectedIndices: res?.selectedIndices,
          allMultipliers: res?.allMultipliers,
          revealedMultipliers: res?.revealedMultipliers,
          houseEdge: res?.houseEdge,
        });
      }
    } catch {
      // Local store check non-blocking
    }
  }, [ready, game, clientSeed, serverSeed, nonce, calculatedHash]);

  // Query backend verification API with debounce
  useEffect(() => {
    if (!ready) {
      setApiVerification(null);
      return;
    }
    let cancelled = false;

    setIsVerifyingRound(true);
    const timer = setTimeout(() => {
      ProvablyFairAPI.verifyOutcome({
        game,
        serverSeed: cleanServerSeed,
        clientSeed: cleanClientSeed,
        nonce: Number(nonce) || 0,
        serverSeedHash: cleanServerSeedHash || calculatedHash || undefined,
        options: {
          mines: params.mines,
          segments: params.wheelSegments ?? 10,
          risk: roundDetails?.risk ?? 'medium',
          rows: roundDetails?.rows ?? params.plinkoRows,
          difficulty: roundDetails?.difficulty || params.difficulty || initial.difficulty || 'medium',
          moleCount: (roundDetails as any)?.moleCount || (roundDetails as any)?.result?.moleCount || params.moleCount || 4,
          selectedIndices: roundDetails?.selectedIndices,
          houseEdge: roundDetails?.houseEdge,
          spinsCount: roundDetails?.spinsCount || params.spinsCount,
        },
      })
        .then((res: any) => {
          if (!cancelled) {
            setIsVerifyingRound(false);
            setApiVerification(res);
            const apiRound = res?.roundDetails || res?.data?.roundDetails;
            const detectedGame = res?.game || res?.data?.game;
            if (detectedGame && isFairGame(detectedGame) && detectedGame !== game) {
              setGame(detectedGame);
              try {
                const currentUrl = new URL(window.location.href);
                currentUrl.searchParams.set('game', detectedGame);
                window.history.replaceState(null, '', currentUrl.toString());
              } catch { }
            }
            if (apiRound) {
              setRoundDetails((prev) => ({ ...prev, ...apiRound }));
              if (apiRound.clientSeed && apiRound.clientSeed !== clientSeed) {
                setClientSeed(apiRound.clientSeed);
              }
              if (apiRound.segments != null) {
                setParams((prev) => ({ ...prev, wheelSegments: Number(apiRound.segments) }));
              }
              if (apiRound.mineCount != null || apiRound.mines != null) {
                setParams((prev) => ({ ...prev, mines: Number(apiRound.mineCount ?? apiRound.mines) }));
              }
              if (apiRound.moleCount != null || apiRound.moles != null) {
                setParams((prev) => ({ ...prev, moleCount: Number(apiRound.moleCount ?? apiRound.moles) }));
              }
              if (apiRound.difficulty) {
                setParams((prev) => ({ ...prev, difficulty: String(apiRound.difficulty).toLowerCase() }));
              }
              if (apiRound.rows != null) {
                setParams((prev) => ({ ...prev, plinkoRows: Number(apiRound.rows) }));
              }
              if (apiRound.risk) {
                setRoundDetails((prev: any) => ({ ...prev, risk: apiRound.risk }));
              }
              if (apiRound.spinsCount != null) {
                setParams((prev) => ({ ...prev, spinsCount: Number(apiRound.spinsCount) }));
              }
            }
          }
        })
        .catch(() => {
          if (!cancelled) {
            setIsVerifyingRound(false);
            setApiVerification(null);
            setRoundDetails(undefined);
          }
        });
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [ready, game, clientSeed, serverSeed, serverSeedHash, calculatedHash, nonce, params.mines, params.difficulty, params.spinsCount]);

  const result = ready && roundDetails && computed?.game === game ? computed : null;

  const isCommittedHashProvided = serverSeedHash.trim().length > 0;
  const isHashMatching =
    isCommittedHashProvided &&
    calculatedHash.length > 0 &&
    calculatedHash.toLowerCase() === serverSeedHash.trim().toLowerCase();

  return (
    <section className="section">
      <SectionHeading icon={SearchCheck} title="Verify a bet" />
      <div className="grid gap-5 content-md:grid-cols-2">
        {/* Result & Cryptographic Proof */}
        <div className="flex flex-col gap-5">
          <Card variant="surface" padded={false} title="Result" className="h-fit">
            <div className="p-5 content-sm:p-7">
              <GameResult
                result={result}
                seeds={
                  ready
                    ? {
                      clientSeed: cleanClientSeed,
                      serverSeed: cleanServerSeed,
                      nonce: Number(nonce) || 0,
                      options: {
                        difficulty: roundDetails?.difficulty || params.difficulty,
                        moleCount: (roundDetails as any)?.moleCount || (roundDetails as any)?.result?.moleCount || params.moleCount || 4,
                        selectedIndices: roundDetails?.selectedIndices,
                        houseEdge: roundDetails?.houseEdge,
                      },
                    }
                    : undefined
                }
                roundDetails={roundDetails}
                isLoading={isVerifyingRound}
              />

            </div>
          </Card>

          {/* Cryptographic Hash Verification Box */}
          <Card variant="surface" padded={false} title="Cryptographic Proof & Commitment" className="h-fit">
            <div className="flex flex-col gap-4 p-5 content-sm:p-7 text-xs">
              {/* Commitment Check Status */}
              {isCommittedHashProvided && (
                <div
                  className={`flex items-start gap-2.5 rounded-lg border p-3 ${isHashMatching
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                    : 'border-rose-500/30 bg-rose-500/10 text-rose-400'
                    }`}
                >
                  {isHashMatching ? (
                    <CheckCircle2 className="size-5 shrink-0 text-emerald-400 mt-0.5" />
                  ) : (
                    <AlertTriangle className="size-5 shrink-0 text-rose-400 mt-0.5" />
                  )}
                  <div>
                    <p className="font-semibold text-sm">
                      {isHashMatching
                        ? 'SHA-256 Commitment Verified'
                        : 'Commitment Hash Mismatch'}
                    </p>
                    <p className="mt-0.5 text-xs text-white/70">
                      {isHashMatching
                        ? 'The revealed Server Seed matches the pre-round committed hash exactly. The operator could not have tampered with the outcome.'
                        : 'The revealed Server Seed does NOT produce the expected hash. Please verify the entered seeds.'}
                    </p>
                  </div>
                </div>
              )}

              {/* Calculated Hash */}
              <div>
                <span className="flex items-center gap-1.5 font-medium text-white/60 mb-1">
                  <Hash className="size-3.5" /> SHA-256(Server Seed)
                </span>
                <div className="rounded-lg border border-white/10 bg-black/30 p-2.5 font-mono text-2xs break-all text-white/90">
                  {calculatedHash || (
                    <span className="italic text-white/30">Enter a server seed to compute hash</span>
                  )}
                </div>
              </div>

              {/* HMAC-SHA256 Output */}
              {roundDetails && apiVerification?.hmac && (
                <div>
                  <span className="flex items-center gap-1.5 font-medium text-white/60 mb-1">
                    <Key className="size-3.5" /> HMAC-SHA256(Server Seed, Client Seed : Nonce)
                  </span>
                  <div className="rounded-lg border border-white/10 bg-black/30 p-2.5 font-mono text-2xs break-all text-accent-cyan">
                    {apiVerification.hmac}
                  </div>
                </div>
              )}

              {/* Verification Steps from Engine */}
              {roundDetails && apiVerification?.steps && apiVerification.steps.length > 0 && (
                <div className="mt-2 border-t border-white/10 pt-3">
                  <span className="flex items-center gap-1.5 font-semibold text-white/80 mb-2">
                    <FileCheck className="size-3.5 text-primary" /> Step-by-Step Calculation Breakdown
                  </span>
                  <div className="space-y-2">
                    {apiVerification.steps.map((st, i) => (
                      <div key={i} className="rounded-md bg-white/[0.03] p-2.5 border border-white/5">
                        <div className="flex items-center justify-between text-2xs font-semibold text-white/90 mb-0.5">
                          <span>{st.title}</span>
                          <span className="font-mono text-white/50 text-[10px]">
                            {typeof st.value === 'object' ? JSON.stringify(st.value) : String(st.value)}
                          </span>
                        </div>
                        <p className="text-[11px] text-white/60 leading-relaxed">{st.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Bet Details Form */}
        <Card
          variant="surface"
          padded={false}
          title="Bet details"
          className="h-fit"
        >
          <form
            className="flex flex-col gap-4 p-5 content-sm:p-7"
            onSubmit={(e) => e.preventDefault()}
          >
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-foreground">Game</label>
              <OptionsList
                open={isGameOpen}
                setOpen={setIsGameOpen}
                label=""
                options={GAME_OPTIONS}
                value={game}
                onChange={(value) => setGame(value as FairGame)}
              />
            </div>
            <Input
              variant="field"
              label="Client seed"
              placeholder="Enter client seed"
              value={clientSeed}
              onChange={(e) => setClientSeed(e.target.value)}
              autoComplete="off"
              spellCheck={false}
            />
            <Input
              variant="field"
              label="Server seed"
              placeholder="Enter server seed"
              value={serverSeed}
              onChange={(e) => setServerSeed(e.target.value)}
              autoComplete="off"
              spellCheck={false}
            />
            <Input
              variant="field"
              label="Committed Server Seed Hash (Optional)"
              placeholder="Paste the pre-round hash commitment"
              value={serverSeedHash}
              onChange={(e) => setServerSeedHash(e.target.value)}
              autoComplete="off"
              spellCheck={false}
            />
            <Input
              variant="field"
              label="Nonce"
              placeholder="Enter nonce"
              inputMode="numeric"
              value={nonce}
              onChange={(e) => setNonce(e.target.value.replace(/\D/g, ''))}
              autoComplete="off"
            />
            {game === 'twist' && (
              <Input
                variant="field"
                label="Spins Count"
                placeholder="Number of spins in round"
                inputMode="numeric"
                value={String(params.spinsCount ?? 1)}
                onChange={(e) => {
                  const val = Math.max(1, Number(e.target.value.replace(/\D/g, '')) || 1);
                  setParams((prev) => ({ ...prev, spinsCount: val }));
                }}
                autoComplete="off"
              />
            )}
          </form>
        </Card>
      </div>
    </section >
  );
}

