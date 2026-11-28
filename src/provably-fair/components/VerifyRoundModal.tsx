import { useState } from 'react';
import { CheckCircle2, Copy, ExternalLink, ShieldCheck, X } from 'lucide-react';
import type { UnifiedRound } from '@games/core/types';
import { Button, Card, Input } from '@shared/components/ui';
import { ProvablyFairAPI, type VerificationResponse } from '../services/provablyFairApi';

interface VerifyRoundModalProps {
  round: UnifiedRound | null;
  onClose: () => void;
}

export function VerifyRoundModal({ round, onClose }: VerifyRoundModalProps) {
  if (!round) return null;

  const [copied, setCopied] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [result, setResult] = useState<VerificationResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const copyToClipboard = (text: string, label: string) => {
    void navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleVerify = async () => {
    if (!round.serverSeed) {
      setError('Server seed is currently confidential on active seed pair. Rotate your seeds in Provably Fair page to reveal.');
      return;
    }

    try {
      setVerifying(true);
      setError(null);
      const roundRes = (round as any).result;
      const difficulty = ((round as any).difficulty || roundRes?.difficulty || '').toLowerCase();
      const moleCount = Number((round as any).moleCount || roundRes?.moleCount || 4);
      const res = await ProvablyFairAPI.verifyOutcome({
        game: round.gameId,
        serverSeed: round.serverSeed,
        clientSeed: round.clientSeed || 'client_seed',
        nonce: round.nonce ?? 0,
        serverSeedHash: round.serverSeedHash,
        options: {
          difficulty: difficulty || undefined,
          moleCount: round.gameId === 'moles' ? moleCount : undefined,
          selectedIndices: round.gameId === 'bars' ? ((round as any).selectedIndices || roundRes?.selectedIndices) : undefined,
          houseEdge: round.gameId === 'bars' ? ((round as any).houseEdge || roundRes?.houseEdge) : undefined,
          spinsCount: round.gameId === 'twist' ? ((round as any).spinsCount || roundRes?.spinsCount || roundRes?.totalSpins) : undefined,
        },
      });
      setResult(res);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Verification failed');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <Card
        variant="panel"
        className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto border border-white/10 bg-bg-800 p-6 shadow-2xl"
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-white/50 hover:bg-white/10 hover:text-white"
        >
          <X className="size-5" />
        </button>

        <div className="mb-6 flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-accent-green/20 text-accent-green">
            <ShieldCheck className="size-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Provably Fair Verification</h3>
            <p className="text-xs text-muted">
              Round #{round.id.slice(0, 8)} • {round.gameName}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <div className="mb-1 flex items-center justify-between text-xs text-muted">
              <span>Server Seed Hash (Public Commitment)</span>
              {round.serverSeedHash && (
                <button
                  type="button"
                  onClick={() => copyToClipboard(round.serverSeedHash!, 'hash')}
                  className="flex items-center gap-1 text-2xs text-white/70 hover:text-white"
                >
                  <Copy className="size-3" />
                  {copied === 'hash' ? 'Copied' : 'Copy'}
                </button>
              )}
            </div>
            <Input
              variant="field"
              readOnly
              value={round.serverSeedHash || 'Generated & committed on server'}
              className="font-mono text-xs text-white/90"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between text-xs text-muted">
              <span>Server Seed</span>
              {round.serverSeed && (
                <button
                  type="button"
                  onClick={() => copyToClipboard(round.serverSeed!, 'serverSeed')}
                  className="flex items-center gap-1 text-2xs text-white/70 hover:text-white"
                >
                  <Copy className="size-3" />
                  {copied === 'serverSeed' ? 'Copied' : 'Copy'}
                </button>
              )}
            </div>
            <Input
              variant="field"
              readOnly
              value={
                round.serverSeed ||
                'Hidden (Active Seed Pair). Rotate your seeds in Provably Fair page to reveal.'
              }
              className="font-mono text-xs text-white/90"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="mb-1 block text-xs text-muted">Client Seed</span>
              <Input
                variant="field"
                readOnly
                value={round.clientSeed || 'Default Client Seed'}
                className="font-mono text-xs text-white/90"
              />
            </div>
            <div>
              <span className="mb-1 block text-xs text-muted">Nonce</span>
              <Input
                variant="field"
                readOnly
                value={String(round.nonce ?? 0)}
                className="font-mono text-xs text-white/90"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-accent-gold/30 bg-accent-gold/10 p-3 text-xs text-accent-gold">
              {error}
            </div>
          )}

          {result && (
            <div className="rounded-xl border border-accent-green/30 bg-accent-green/10 p-4">
              <div className="mb-2 flex items-center gap-2 font-bold text-accent-green">
                <CheckCircle2 className="size-4" />
                <span>Outcome Verified Fair</span>
              </div>
              <p className="text-xs text-white/80">
                Calculated outcome: <span className="font-mono font-bold text-white">{JSON.stringify(result.outcome)}</span>
              </p>
              <div className="mt-3 divide-y divide-white/5 border-t border-white/10 pt-2 text-2xs text-muted">
                {result.steps?.map((step, idx) => (
                  <div key={idx} className="py-1">
                    <span className="font-semibold text-white/90">{step.title}</span>
                    <p className="text-white/60">{step.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-2 flex items-center justify-between gap-3 border-t border-white/5 pt-4">
            {(() => {
              const roundRes = (round as any).result;
              const roundDiff = ((round as any).difficulty || roundRes?.difficulty || '').toLowerCase();
              const diffParam = roundDiff ? `&difficulty=${encodeURIComponent(roundDiff)}` : '';
              return (
                <a
                  href={`/provably-fair/verify?game=${encodeURIComponent(round.gameId)}&serverSeed=${encodeURIComponent(
                    round.serverSeed || ''
                  )}&serverSeedHash=${encodeURIComponent(
                    round.serverSeedHash || ''
                  )}&clientSeed=${encodeURIComponent(round.clientSeed || '')}&nonce=${round.nonce ?? 0}${diffParam}`}
                  className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                >
                  <ExternalLink className="size-3.5" />
                  Open Calculator
                </a>
              );
            })()}

            <div className="flex gap-2">
              <Button variant="secondary" onClick={onClose}>
                Close
              </Button>
              <Button
                variant="default"
                onClick={() => void handleVerify()}
                disabled={verifying}
              >
                {verifying ? 'Checking...' : 'Verify Cryptographically'}
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
