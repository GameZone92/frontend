import { Modal } from '@shared/components/ui';
import type { GameAccent } from '@games/types';
import { gameMap } from '@games/installedGames';
import { Heading, Paragraph } from './ui';

interface GameRulesModalProps {
  gameId: string;
  open: boolean;
  onClose: () => void;
}

const ACCENT_TEXT: Record<GameAccent, string> = {
  green: 'text-accent-green',
  cyan: 'text-accent-green',
  gold: 'text-accent-green',
  pink: 'text-accent-green',
  purple: 'text-accent-green',
  red: 'text-accent-green',
  blue: 'text-accent-green',
  yellow: 'text-accent-green',
};

const ACCENT_RING: Record<GameAccent, string> = {
  green: 'ring-accent-green/35 bg-accent-green/10',
  cyan: 'ring-accent-green/35 bg-accent-green/10',
  gold: 'ring-accent-green/35 bg-accent-green/10',
  pink: 'ring-accent-green/35 bg-accent-green/10',
  purple: 'ring-accent-green/35 bg-accent-green/10',
  red: 'ring-accent-green/35 bg-accent-green/10',
  blue: 'ring-accent-green/35 bg-accent-green/10',
  yellow: 'ring-accent-green/35 bg-accent-green/10',
};

const ACCENT_DOT: Record<GameAccent, string> = {
  green: 'bg-accent-green',
  cyan: 'bg-accent-green',
  gold: 'bg-accent-green',
  pink: 'bg-accent-green',
  purple: 'bg-accent-green',
  red: 'bg-accent-green',
  blue: 'bg-accent-green',
  yellow: 'bg-accent-green',
};

export function GameRulesModal({ gameId, open, onClose }: GameRulesModalProps) {
  const rules = gameMap.get(gameId)?.rules;
  if (!rules) return null;

  const accentText = ACCENT_TEXT[rules.accent];
  const accentRing = ACCENT_RING[rules.accent];
  const accentDot = ACCENT_DOT[rules.accent];

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={
        <div className="flex items-center gap-3">
          <span
            className={[
              'flex h-9 w-9 items-center justify-center rounded-xl ring-1 backdrop-blur',
              accentRing,
            ].join(' ')}
          >
            <svg
              viewBox="0 0 24 24"
              className={['h-5 w-5', accentText].join(' ')}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 16v-4M12 8h.01" />
            </svg>
          </span>
          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-[0.32em] text-white/40">
                How to play
              </span>
            </div>
            <div className="font-display text-xl font-extrabold">
              <span className={accentText}>{rules.title}</span>
            </div>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-5">
        <Paragraph variant="lead">{rules.tagline}</Paragraph>

        <div className="flex flex-col gap-4">
          {rules.sections.map((section) => (
            <section
              key={section.heading}
              className="rounded-2xl border border-white/5 bg-bg-700/40 px-4 py-3.5"
            >
              <Heading as="h3" variant="label" className="mb-3 flex items-center gap-2 text-foreground/80">
                <span
                  className={['h-1.5 w-1.5 rounded-full', accentDot].join(' ')}
                />
                {section.heading}
              </Heading>

              {section.bullets ? (
                <ul className="flex flex-col gap-1.5">
                  {section.bullets.map((b, i) => (
                    <li
                      key={i}
                      className="flex gap-2.5 text-sm leading-relaxed text-white/75"
                    >
                      <span
                        aria-hidden
                        className="mt-2 h-1 w-1 shrink-0 rounded-full bg-white/35"
                      />
                      <span className="min-w-0">{b}</span>
                    </li>
                  ))}
                </ul>
              ) : null}

              {section.payouts ? (
                <ul className="flex flex-col divide-y divide-white/5">
                  {section.payouts.map((p, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0"
                    >
                      <span className="text-sm text-white/75">{p.label}</span>
                      <span
                        className={[
                          'font-mono text-xs font-extrabold tabular-nums',
                          accentText,
                        ].join(' ')}
                      >
                        {p.value}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}

              {section.note ? (
                <Paragraph variant="small" className="mt-3 border-t border-white/5 pt-3 italic">
                  {section.note}
                </Paragraph>
              ) : null}
            </section>
          ))}
        </div>
      </div>
    </Modal>
  );
}
