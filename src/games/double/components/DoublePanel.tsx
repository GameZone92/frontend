import { useState } from 'react';
import { motion } from 'framer-motion';
import { AuthPromptHost } from '../../core';
import { Card, Input } from '@shared/components/ui';
import { useIsAuthed } from '@shared/store/authStore';
import { useWalletStore } from '@shared/store/walletStore';
import { formatMoney } from '@shared/utils/format';
import { useDoubleStore } from '../store/doubleStore';
import type { DoubleColor } from '../types';
import { colorLabel, PAYOUT_BY_COLOR } from '../utils/double';

const QUICK_AMOUNTS = [5, 10, 50, 100];

interface ColorOption {
  id: DoubleColor;
  swatch: string;
  ringActive: string;
  textActive: string;
  glyph: 'dot' | 'gem' | 'dot-dark';
}

const COLOR_OPTIONS: ColorOption[] = [
  {
    id: 'red',
    swatch: 'bg-accent-red',
    ringActive: 'ring-accent-red/70 bg-accent-red/15',
    textActive: 'text-accent-red',
    glyph: 'dot',
  },
  {
    id: 'green',
    swatch: 'bg-accent-green',
    ringActive: 'ring-accent-green/70 bg-accent-green/15',
    textActive: 'text-accent-green',
    glyph: 'gem',
  },
  {
    id: 'black',
    swatch: 'bg-bg-700 ring-1 ring-white/15',
    ringActive: 'ring-white/55 bg-white/8',
    textActive: 'text-white',
    glyph: 'dot-dark',
  },
];

export function DoublePanel() {
  const isAuthed = useIsAuthed();
  const balance = useWalletStore((s) => s.balance);
  const status = useDoubleStore((s) => s.status);
  const betInput = useDoubleStore((s) => s.betInput);
  const setBetInput = useDoubleStore((s) => s.setBetInput);
  const pickColor = useDoubleStore((s) => s.pickColor);
  const setPickColor = useDoubleStore((s) => s.setPickColor);
  const clearError = useDoubleStore((s) => s.clearError);
  const spin = useDoubleStore((s) => s.spin);
  const isHydrating = useDoubleStore((s) => s.isHydrating);
  const isSubmitting = useDoubleStore((s) => s.isSubmitting);
  const error = useDoubleStore((s) => s.error);

  const [betText, setBetText] = useState(String(betInput));
  const [authOpen, setAuthOpen] = useState(false);

  const [prevBetInput, setPrevBetInput] = useState(betInput);
  if (prevBetInput !== betInput) {
    setPrevBetInput(betInput);
    setBetText(String(betInput));
  }

  const isRolling = status === 'rolling';
  const isBusy = isRolling || isHydrating || isSubmitting;
  const betLocked = isBusy;
  const insufficient = isAuthed && !isBusy && betInput > balance;

  const onBetTextChange = (v: string) => {
    clearError();
    setBetText(v);
    const n = Number(v);
    if (Number.isFinite(n) && n >= 0) setBetInput(n);
  };

  const handleBet = () => {
    if (!isAuthed) {
      setAuthOpen(true);
      return;
    }
    if (isBusy || insufficient) return;
    void spin();
  };

  return (
    <Card
      title="Place Bet"
      icon={
        <svg
          viewBox="0 0 24 24"
          className="h-3.5 w-3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      }
    >
      <div className="flex flex-col gap-4">
        <Input
          label="Bet amount"
          type="number"
          min={0}
          step={1}
          inputMode="decimal"
          value={betText}
          onChange={(e) => onBetTextChange(e.target.value)}
          prefix={<span className="font-bold text-accent-green">$</span>}
          disabled={betLocked}
          suffix={
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={betLocked || betInput <= 0}
                onClick={() => setBetInput(betInput / 2)}
                className="flex h-7 w-9 items-center justify-center rounded-md bg-bg-800/80 text-2xs font-bold text-white/75 ring-1 ring-white/10 transition-colors hover:bg-bg-600 hover:text-accent-green disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Halve bet"
                title="1/2"
              >
                1/2
              </button>
              <button
                type="button"
                disabled={betLocked || betInput * 2 > balance}
                onClick={() => setBetInput(Math.min(balance, betInput * 2))}
                className="flex h-7 w-9 items-center justify-center rounded-md bg-bg-800/80 text-2xs font-bold text-white/75 ring-1 ring-white/10 transition-colors hover:bg-bg-600 hover:text-accent-green disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Double bet"
                title="2x"
              >
                2x
              </button>
            </div>
          }
        />

        <div className="grid grid-cols-4 gap-2">
          {QUICK_AMOUNTS.map((q) => (
            <button
              key={q}
              type="button"
              className="chip"
              disabled={betLocked}
              onClick={() => {
                clearError();
                setBetInput(q);
              }}
            >
              ${q}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-2xs font-bold uppercase tracking-[0.06em] text-muted">
            Select colour
          </span>
          <div className="grid grid-cols-3 gap-2">
            {COLOR_OPTIONS.map((opt) => {
              const isActive = pickColor === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={betLocked}
                  onClick={() => {
                    clearError();
                    setPickColor(opt.id);
                  }}
                  className={[
                    'group relative flex flex-col items-center justify-center gap-1 rounded-xl border px-2 py-3 ring-1 transition-all',
                    isActive
                      ? `border-transparent ${opt.ringActive} ${opt.textActive}`
                      : 'border-white/5 bg-bg-800/40 text-white/65 hover:border-white/15 ring-white/10',
                    betLocked ? 'cursor-not-allowed opacity-50' : '',
                  ].join(' ')}
                >
                  <span className="flex items-center gap-1.5">
                    {opt.glyph === 'gem' ? (
                      <svg
                        viewBox="0 0 24 24"
                        className={[
                          'h-3.5 w-3.5',
                          isActive ? '' : 'text-accent-green',
                        ].join(' ')}
                        fill="currentColor"
                      >
                        <path d="M6 4h12l3 5-9 11L3 9z" />
                      </svg>
                    ) : (
                      <span
                        className={['h-3 w-3 rounded-full', opt.swatch].join(
                          ' ',
                        )}
                      />
                    )}
                    <span className="text-2xs font-bold uppercase tracking-[0.06em]">
                      {colorLabel(opt.id)}
                    </span>
                  </span>
                  <span className="font-mono text-base font-bold tabular-nums">
                    x{PAYOUT_BY_COLOR[opt.id]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <motion.button
          type="button"
          disabled={isBusy || insufficient}
          onClick={handleBet}
          whileTap={!isBusy && !insufficient ? { scale: 0.97 } : undefined}
          className={[
            'relative order-first flex h-16 w-full items-center justify-center gap-2 overflow-hidden rounded-2xl px-5 transition-all frame-wide:order-none',
            isBusy || insufficient
              ? 'bg-bg-700 text-white/55'
              : 'bg-gradient-to-r from-accent-green via-accent-cyan to-accent-green text-bg-950 shadow-glow shine-overlay',
          ].join(' ')}
        >
          <span className="whitespace-nowrap text-base font-bold uppercase tracking-[0.06em]">
            {!isAuthed
              ? 'Sign in to play'
              : isHydrating
                ? 'Loading history...'
                : isSubmitting
                  ? 'Spinning...'
                  : isRolling
                    ? 'Rolling...'
                    : insufficient
                      ? 'Insufficient balance'
                      : `Bet on ${colorLabel(pickColor)} · $${formatMoney(
                          betInput,
                        )}`}
          </span>
        </motion.button>

        {error ? (
          <p className="text-center text-2xs font-medium text-accent-red/90">
            {error}
          </p>
        ) : null}
      </div>

      <AuthPromptHost open={authOpen} onClose={() => setAuthOpen(false)} />
    </Card>
  );
}
