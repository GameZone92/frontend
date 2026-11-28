import {
  type CSSProperties,
  type FormEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { GameDefinition } from '@games/types';
import {
  Button,
  Heading,
  Input,
  Paragraph,
  Tag,
  Textarea,
} from '@shared/components/ui';
import { useRequestDockStore } from '@shared/store/requestDockStore';
import { api } from '@/services';
import { artColorFor } from '../data/catalog';
import { CheckIcon, GamesIcon } from '@/shared/components/ui/icons';

interface StickyRequestCTAProps {
  games: GameDefinition[];
}

interface QuoteRequest {
  id: string;
  name: string;
  email: string;
  telegram: string;
  whatsapp: string;
  discord: string;
  games: string[];
  message: string;
  timestamp: number;
}

const STORAGE_KEY = 'winpeer_quote_requests';
const MAX_STORED = 50;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


function persist(req: Omit<QuoteRequest, 'id' | 'timestamp'>) {
  const full: QuoteRequest = {
    ...req,
    id: Math.random().toString(36).slice(2),
    timestamp: Date.now(),
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const list: QuoteRequest[] = raw ? (JSON.parse(raw) as QuoteRequest[]) : [];
    list.unshift(full);
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(list.slice(0, MAX_STORED)),
    );
  } catch {
    void 0;
  }
}

const PANEL_WIDTH = 'w-full sm:w-[460px]';

export function StickyRequestCTA({ games }: StickyRequestCTAProps) {
  const open = useRequestDockStore((s) => s.open);
  const initialGameIds = useRequestDockStore((s) => s.initialGameIds);
  const openWithIds = useRequestDockStore((s) => s.openWithIds);
  const closeDock = useRequestDockStore((s) => s.close);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [telegram, setTelegram] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [discord, setDiscord] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    contact?: string;
    games?: string;
  }>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const formRef = useRef<HTMLFormElement>(null);

  const [prevOpen, setPrevOpen] = useState(open);
  const [prevInitialIds, setPrevInitialIds] = useState<string[] | null>(
    initialGameIds,
  );

  const ART_HEX: Record<string, string> = {
  'var(--art-green)': '#00572a',
  'var(--art-red)': '#890120',
  'var(--art-orange)': '#a94200',
  'var(--art-purple)': '#580d93',
  'var(--art-blue)': '#004794',
  'var(--art-yellow)': '#9b7000',
  };
  const escapeHtml = (s: string) =>
    s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
  const picked = games.filter((g) => selected.has(g.id));


  if (prevOpen !== open || prevInitialIds !== initialGameIds) {
    setPrevOpen(open);
    setPrevInitialIds(initialGameIds);
    if (open) {
      setName('');
      setEmail('');
      setTelegram('');
      setWhatsapp('');
      setDiscord('');
      setSelected(
        initialGameIds && initialGameIds.length > 0
          ? new Set(initialGameIds)
          : new Set(),
      );
      setMessage('');
      setErrors({});
      setSubmitted(false);
      setSubmitting(false);
      setSubmitError(null);
    }
  }

  useEffect(() => {
    if (!open) return;
    const scrollY = window.scrollY;
    const prevPosition = document.body.style.position;
    const prevTop = document.body.style.top;
    const prevWidth = document.body.style.width;
    const prevOverflow = document.body.style.overflow;
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.position = prevPosition;
      document.body.style.top = prevTop;
      document.body.style.width = prevWidth;
      document.body.style.overflow = prevOverflow;
      window.scrollTo(0, scrollY);
    };
  }, [open]);

  const allSelected = games.length > 0 && selected.size === games.length;

  const selectAllGames = () => {
    setSelected(new Set(games.map((g) => g.id)));
    if (errors.games) setErrors((p) => ({ ...p, games: undefined }));
  };

  const toggleGame = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    if (errors.games) setErrors((p) => ({ ...p, games: undefined }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const nm = name.trim();
    const em = email.trim();
    const tg = telegram.trim();
    const wa = whatsapp.trim();
    const dc = discord.trim();
    const next: typeof errors = {};

    if (!nm) {
      next.name = 'Your name is required';
    } else if (nm.length < 2) {
      next.name = 'Please enter your name';
    } else if (nm.length > 120) {
      next.name = 'Name must be 120 characters or less';
    }

    if (em) {
      if (em.length > 254) {
        next.email = 'Email must be 254 characters or less';
      } else if (!EMAIL_RE.test(em)) {
        next.email = 'Enter a valid email';
      }
    }

    const WHATSAPP_RE = /^\+?[0-9][0-9\s().-]{6,38}$/;
    if (wa) {
      if (wa.length > 40) {
        next.contact = 'WhatsApp must be 40 characters or less';
      } else if (!WHATSAPP_RE.test(wa)) {
        next.contact = 'Please provide a valid WhatsApp number';
      }
    }

    if (tg && tg.length > 160) {
      next.contact = 'Telegram must be 160 characters or less';
    }

    if (dc && dc.length > 160) {
      next.contact = 'Discord must be 160 characters or less';
    }

    const anyContact = Boolean(em || tg || wa || dc);
    if (!anyContact) {
      next.contact = 'Fill at least one — email, telegram, WhatsApp or discord';
    }

    if (selected.size === 0) {
      next.games = 'Pick at least one game';
    }

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    setSubmitError(null);

    const selectedGamesNames = games
      .filter((g) => selected.has(g.id))
      .map((g) => g.name ?? g.id);

    try {
      // 1. POST to API
      await api.post('/enquiries', {
        name: nm,
        email: em || null,
        telegram: tg || null,
        whatsapp: wa || null,
        discord: dc || null,
        games: selectedGamesNames,
        message: message.trim() || null,
      });

      // 2. Persist locally to winpeer_quote_requests
      const gamesList = games
        .filter((g) => selected.has(g.id))
        .map((g, i) => `${i + 1}. ${g.name ?? g.id}`);

      persist({
        name: nm,
        email: em,
        telegram: tg,
        whatsapp: wa,
        discord: dc,
        games: gamesList,
        message: message.trim(),
      });

      // 3. Send email in parallel/sequence (if it fails, we still consider form submission success)
      // await sendEmail();

      setSubmitted(true);
    } catch (err: unknown) {
      console.error('Enquiry submission error:', err);
      let msg = 'Failed to submit request. Please try again.';
      if (err && typeof err === 'object' && 'response' in err) {
        const errObj = err as { response?: { data?: { message?: string } } };
        if (errObj.response?.data?.message) {
          msg = errObj.response.data.message;
        }
      }
      setSubmitError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {!open ? (
          // Outer element only positions the button; Framer Motion writes its
          // own inline `transform` for scale/y on the inner element, which
          // would otherwise clobber any transform set on the same node.
          // Below `md` it sits above the fixed bottom tab bar.
          <div className="sticky-cta fixed bottom-[calc(6rem+env(safe-area-inset-bottom))] right-4 z-40 md:bottom-6 md:right-6">
            <motion.div
              key="cta-button"
              initial={{ opacity: 0, scale: 0.7, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.7, y: 20 }}
              transition={{ duration: 0.3, ease: [0.18, 0.84, 0.31, 1] }}
            >
              <Button
                type="button"
                size="none"
                onClick={() => openWithIds()}
                aria-label="Request games — get pricing"
                className="relative h-12 w-12 rounded-full shadow-lg ring-1 ring-foreground/15 transition-[color,background-color,transform] hover:scale-[1.03] active:scale-[0.98]"
              >
                <span
                  aria-hidden
                  className="relative flex h-8 w-8 items-center justify-center rounded-full bg-foreground/15 ring-1 ring-foreground/25"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M4 4h16v12H5.5L4 18V4z" />
                    <path d="M9 9h6M9 12h4" />
                  </svg>
                </span>
              </Button>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {open ? (
          <motion.button
            key="cta-backdrop"
            type="button"
            aria-label="Close request panel"
            onClick={closeDock}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-(--z-modal) bg-black/70 backdrop-blur-sm"
          />
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {open ? (
          // Outer element only centres the panel; Framer Motion writes its own
          // inline `transform` on the inner element, so centring can't live there.
          <div
            key="cta-panel-wrap"
            className="pointer-events-none fixed inset-0 z-[calc(var(--z-modal)+1)] flex items-center justify-center p-4"
          >
            <motion.div
              key="cta-panel"
              initial={{ opacity: 0, y: 24, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.94 }}
              transition={{ duration: 0.28, ease: [0.18, 0.84, 0.31, 1] }}
              className={[
                'surface-sheen pointer-events-auto flex max-h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl',
                PANEL_WIDTH,
              ].join(' ')}
            >
              <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow">
                    <GamesIcon />
                  </span>
                  <div className="flex flex-col gap-1 leading-tight">
                    <Heading variant="dialog">Request games</Heading>
                    <Tag
                      variant="meta"
                      className="text-xs font-medium text-success"
                    >
                      50% off · reply within 24h
                    </Tag>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  onClick={closeDock}
                  aria-label="Close"
                  className="h-8 w-8 rounded-full"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </Button>
              </div>

              <div
                className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 [&::-webkit-scrollbar]:hidden"
                style={{ scrollbarWidth: 'none' }}
              >
                {submitted ? (
                  <DockSuccess
                    games={games.filter((g) => selected.has(g.id))}
                    onClose={closeDock}
                  />
                ) : (
                  <form
                    ref={formRef}
                    onSubmit={handleSubmit}
                    className="flex flex-col gap-3.5"
                    noValidate
                  >
                    <Paragraph variant="small" className="-mt-1">
                      Tell us which games you need — we&apos;ll send pricing
                      within 24 hours.
                    </Paragraph>

                    <Input
                      variant="field"
                      label="Your name"
                      type="text"
                      name="name"
                      autoComplete="name"
                      maxLength={80}
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name)
                          setErrors((p) => ({ ...p, name: undefined }));
                      }}
                      placeholder="Jane Smith"
                      {...(errors.name ? { error: errors.name } : {})}
                    />

                    <div className="flex flex-col gap-2 rounded-xl border border-border bg-secondary/30 p-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <Heading
                          as="h4"
                          variant="label"
                          className="normal-case tracking-normal text-foreground"
                        >
                          Contact
                        </Heading>
                        <Tag variant="meta" className="text-xs text-success">
                          Fill at least one
                        </Tag>
                      </div>

                      <Input
                        variant="field"
                        type="email"
                        name="email"
                        autoComplete="email"
                        maxLength={254}
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errors.email)
                            setErrors((p) => ({ ...p, email: undefined }));
                          if (errors.contact)
                            setErrors((p) => ({ ...p, contact: undefined }));
                        }}
                        placeholder="Email — you@company.com"
                        {...(errors.email ? { error: errors.email } : {})}
                      />

                      <Input
                        variant="field"
                        type="text"
                        name="telegram"
                        maxLength={80}
                        value={telegram}
                        onChange={(e) => {
                          setTelegram(e.target.value);
                          if (errors.contact)
                            setErrors((p) => ({ ...p, contact: undefined }));
                        }}
                        placeholder="Telegram — @username or t.me/link"
                      />

                      <Input
                        variant="field"
                        type="tel"
                        name="whatsapp"
                        inputMode="tel"
                        maxLength={30}
                        value={whatsapp}
                        onChange={(e) => {
                          setWhatsapp(e.target.value);
                          if (errors.contact)
                            setErrors((p) => ({ ...p, contact: undefined }));
                        }}
                        placeholder="WhatsApp — +1 555 123 4567"
                      />

                      <Input
                        variant="field"
                        type="text"
                        name="discord"
                        maxLength={80}
                        value={discord}
                        onChange={(e) => {
                          setDiscord(e.target.value);
                          if (errors.contact)
                            setErrors((p) => ({ ...p, contact: undefined }));
                        }}
                        placeholder="Discord — username or invite link"
                      />

                      {errors.contact ? (
                        <Paragraph variant="caption" tone="destructive">
                          {errors.contact}
                        </Paragraph>
                      ) : null}
                    </div>

                    <Field
                      label={`Games · ${selected.size} selected`}
                      error={errors.games}
                      action={
                        <Button
                          type="button"
                          variant="ghost"
                          size="none"
                          onClick={selectAllGames}
                          disabled={allSelected}
                          className="rounded-md px-2 py-1 text-xs text-violet-light"
                        >
                          Select all
                        </Button>
                      }
                    >
                      <div className="grid grid-cols-1 xs:grid-cols-2 gap-1.5 h-33 overflow-x-hidden overflow-y-auto pr-1 [&::-webkit-scrollbar-button]:h-0">
                        {games.map((g) => {
                          const isOn = selected.has(g.id);
                          const artColor = artColorFor(g.id);
                          return (
                            <Button
                              key={g.id}
                              type="button"
                              variant="toggle"
                              size="none"
                              onClick={() => toggleGame(g.id)}
                              aria-pressed={isOn}
                              className="justify-start gap-1.5 rounded-lg px-2 py-1.5 text-left"
                              style={
                                isOn
                                  ? {
                                      borderColor: artColor,
                                      backgroundColor: `color-mix(in oklab, ${artColor} 45%, transparent)`,
                                    }
                                  : undefined
                              }
                            >
                              <span
                                aria-hidden
                                className={[
                                  'flex h-3.5 w-3.5 -mt-px shrink-0 items-center justify-center rounded border',
                                  isOn
                                    ? 'text-foreground'
                                    : 'border-border bg-background/40',
                                ].join(' ')}
                                style={
                                  isOn
                                    ? {
                                        borderColor: artColor,
                                        backgroundColor: artColor,
                                      }
                                    : undefined
                                }
                              >
                                {isOn ? (
                                  <svg
                                    viewBox="0 0 24 24"
                                    className="h-2.5 w-2.5"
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
                              <Heading
                                as="h3"
                                variant="item"
                                className={[
                                  'truncate',
                                  isOn ? 'text-foreground' : '',
                                ].join(' ')}
                              >
                                {g.name}
                              </Heading>
                            </Button>
                          );
                        })}
                      </div>
                      <input
                        type="hidden"
                        name="games"
                        value={games
                          .filter((g) => selected.has(g.id))
                          .map((g, i) => `${i + 1}. ${g.name ?? g.id}`)
                          .join('\n')}
                      />
                      <input
                        type="hidden"
                        name="games_count"
                        value={picked.length === 1 ? '1 game' : `${picked.length} games`}
                      />
                      <input type="hidden" name="whatsapp_digits" value={whatsapp.replace(/\D/g, '')} />
                      <input
                        type="hidden"
                        name="games_html"
                        value={picked
                          .map((g) => {
                            const bg = ART_HEX[artColorFor(g.id)] ?? '#00572a';
                            return `<span style="display:inline-block;margin:0 8px 8px 0;padding:6px 14px;border-radius:999px;background:${bg};border:1px solid rgba(255,255,255,0.14);font-family:'Jost',Arial,sans-serif;font-size:14px;line-height:20px;font-weight:600;color:#ffffff;">${escapeHtml(g.name ?? g.id)}</span>`;
                          })
                          .join('')}
                      />
                    </Field>
                    <Textarea
                      variant="field"
                      label="Message · optional"
                      value={message}
                      name="message"
                      onChange={(e) => setMessage(e.target.value)}
                      maxLength={2000}
                      rows={3}
                      placeholder="Use case, timeline…"
                    />

                    {submitError ? (
                      <Paragraph
                        variant="caption"
                        tone="destructive"
                        className="text-center font-semibold"
                      >
                        {submitError}
                      </Paragraph>
                    ) : null}

                    <Button
                      type="submit"
                      size="xxl"
                      disabled={submitting}
                      className="mt-1"
                    >
                      <span>{submitting ? 'Sending...' : 'Send request'}</span>
                      {submitting ? (
                        <svg
                          className="animate-spin h-3.5 w-3.5"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          />
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          />
                        </svg>
                      ) : (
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
                      )}
                    </Button>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

function Field({
  label,
  error,
  action,
  children,
}: {
  label: string;
  error?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <Heading
          as="h4"
          variant="label"
          className="normal-case tracking-normal text-foreground"
        >
          {label}
        </Heading>
        {action}
      </div>
      {children}
      {error ? (
        <Paragraph variant="caption" tone="destructive">
          {error}
        </Paragraph>
      ) : null}
    </div>
  );
}

function DockSuccess({
  games,
  onClose,
}: {
  games: GameDefinition[];
  onClose: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-4 py-4 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-success/10 text-success ring-1 ring-success/40">
        <CheckIcon className="h-6 w-6" />
      </span>

      <div className="flex flex-col items-center gap-2">
        <Heading as="h3" variant="dialog">
          Request received
        </Heading>
        <Paragraph variant="small" className="max-w-70">
          Thanks — we&apos;ll reach out within 24 hours with pricing and next
          steps.
        </Paragraph>
      </div>

      {games.length > 0 ? (
        <div className="flex w-full flex-col gap-2 rounded-xl border border-border bg-secondary/30 p-3">
          <Heading
            as="h4"
            variant="label"
            className="normal-case tracking-normal text-foreground"
          >
            {games.length === 1
              ? '1 game requested'
              : `${games.length} games requested`}
          </Heading>
          <div className="flex flex-wrap justify-center gap-1.5">
            {games.map((g) => (
              <Tag
                key={g.id}
                variant="pill"
                style={{ '--pill-bg': artColorFor(g.id) } as CSSProperties}
              >
                {g.name ?? g.id}
              </Tag>
            ))}
          </div>
        </div>
      ) : null}

      <Button type="button" size="xxl" onClick={onClose} className="w-full">
        Done
      </Button>
    </div>
  );
}
