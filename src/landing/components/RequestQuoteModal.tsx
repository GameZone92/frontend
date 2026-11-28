import { type FormEvent, type ReactNode, useState } from 'react';
import { motion } from 'framer-motion';
import { Button, Modal, Heading, Paragraph } from '@shared/components/ui';
import type { GameDefinition } from '@games/types';

interface RequestQuoteModalProps {
  open: boolean;
  onClose: () => void;
  games: GameDefinition[];
  initialGameIds?: string[];
}

interface QuoteRequest {
  id: string;
  name: string;
  email: string;
  games: string[];
  message: string;
  timestamp: number;
}

const STORAGE_KEY = 'winpeer_quote_requests';
const MAX_STORED = 50;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function persist(req: QuoteRequest) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const list: QuoteRequest[] = raw ? (JSON.parse(raw) as QuoteRequest[]) : [];
    list.unshift(req);
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(list.slice(0, MAX_STORED)),
    );
  } catch {
    void 0;
  }
}

const INPUT_CLS = [
  'h-11 w-full rounded-xl border border-white/5 bg-bg-700/60 px-3.5',
  'text-base font-semibold text-white outline-none',
  'placeholder:text-white/35',
  'transition-colors focus:border-accent-green/40 focus:bg-bg-700',
].join(' ');

export function RequestQuoteModal({
  open,
  onClose,
  games,
  initialGameIds,
}: RequestQuoteModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [selected, setSelected] = useState<Set<string>>(() =>
    initialGameIds && initialGameIds.length > 0
      ? new Set(initialGameIds)
      : new Set(),
  );
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    games?: string;
  }>({});
  const [submitted, setSubmitted] = useState(false);

  const [prevOpen, setPrevOpen] = useState(open);
  if (prevOpen !== open) {
    setPrevOpen(open);
    if (open) {
      setName('');
      setEmail('');
      setSelected(
        initialGameIds && initialGameIds.length > 0
          ? new Set(initialGameIds)
          : new Set(),
      );
      setMessage('');
      setErrors({});
      setSubmitted(false);
    }
  }

  const toggleGame = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    if (errors.games) setErrors((p) => ({ ...p, games: undefined }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nm = name.trim();
    const em = email.trim();
    const next: typeof errors = {};
    if (nm.length < 2) next.name = 'Please enter your name';
    if (!EMAIL_RE.test(em)) next.email = 'Enter a valid work email';
    if (selected.size === 0) next.games = 'Pick at least one game';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    persist({
      id: Math.random().toString(36).slice(2),
      name: nm,
      email: em,
      games: [...selected],
      message: message.trim(),
      timestamp: Date.now(),
    });
    setSubmitted(true);
  };

  return (
    <Modal open={open} onClose={onClose} title="Request games" size="lg">
      {submitted ? (
        <SuccessState onClose={onClose} />
      ) : (
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4"
          noValidate
        >
          <Paragraph variant="lead" className="-mt-1">
            Tell us which titles you need — we&apos;ll send pricing and a sample
            integration within 24 hours.
          </Paragraph>

          <Field label="Your name" error={errors.name}>
            <input
              type="text"
              autoComplete="name"
              maxLength={80}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
              }}
              placeholder="Jane Smith"
              className={INPUT_CLS}
            />
          </Field>

          <Field label="Work email" error={errors.email}>
            <input
              type="email"
              autoComplete="email"
              maxLength={254}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email)
                  setErrors((p) => ({ ...p, email: undefined }));
              }}
              placeholder="you@company.com"
              className={INPUT_CLS}
            />
          </Field>

          <Field
            label={`Games you need · ${selected.size} selected`}
            error={errors.games}
          >
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {games.map((g) => {
                const isOn = selected.has(g.id);
                return (
                  <Button
                    key={g.id}
                    type="button"
                    variant="toggle"
                    size="none"
                    onClick={() => toggleGame(g.id)}
                    aria-pressed={isOn}
                    className="justify-start rounded-lg px-3 py-2 text-left font-semibold"
                  >
                    <span
                      aria-hidden
                      className={[
                        'flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors',
                        isOn
                          ? 'border-success bg-success text-success-foreground'
                          : 'border-white/20 bg-background/40',
                      ].join(' ')}
                    >
                      {isOn ? (
                        <svg
                          viewBox="0 0 24 24"
                          className="h-3 w-3"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M5 13l4 4L19 7" />
                        </svg>
                      ) : null}
                    </span>
                    <span className="truncate">{g.name}</span>
                  </Button>
                );
              })}
            </div>
          </Field>

          <Field label="Anything else · optional">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={2000}
              rows={4}
              placeholder="Use case, timeline, customisations…"
              className={[
                'w-full rounded-xl border border-white/5 bg-bg-700/60 px-3.5 py-3',
                'text-base font-semibold text-white outline-none resize-none',
                'placeholder:text-white/35',
                'transition-colors focus:border-accent-green/40 focus:bg-bg-700',
              ].join(' ')}
            />
          </Field>

          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
            <Paragraph variant="small">
              We&apos;ll reach out within 24 hours.
            </Paragraph>
            <Button type="submit" size="lg">
              <span>Send request</span>
              <svg
                viewBox="0 0 24 24"
                className="h-3.5 w-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14M13 5l7 7-7 7" />
              </svg>
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-bold uppercase tracking-[0.22em] text-white/55">
        {label}
      </label>
      {children}
      {error ? (
        <span className="text-xs font-semibold text-accent-red">{error}</span>
      ) : null}
    </div>
  );
}

function SuccessState({ onClose }: { onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="flex flex-col items-center py-6 text-center"
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-accent-green/15 ring-1 ring-accent-green/35">
        <svg
          viewBox="0 0 24 24"
          className="h-7 w-7 text-accent-green"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <Heading as="h3" variant="dialog" className="mt-5 text-2xl">
        Request received
      </Heading>
      <Paragraph variant="lead" className="mt-2 max-w-sm">
        Thanks — we&apos;ve logged your interest. We&apos;ll reach out within 24
        hours to walk you through licensing and next steps.
      </Paragraph>
      <Button
        type="button"
        variant="secondary"
        onClick={onClose}
        className="mt-7 rounded-full"
      >
        Close
      </Button>
    </motion.div>
  );
}
