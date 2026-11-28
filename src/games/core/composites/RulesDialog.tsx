import type { GameAccent, GameRules } from '../types';
import { GameHeading } from '../ui/GameHeading';
import { GameModal } from '../ui/GameModal';
import { GameParagraph } from '../ui/GameParagraph';
import { InfoIcon } from '../ui/icons';

/** Token used for each rules accent name. */
// eslint-disable-next-line react-refresh/only-export-components
export const ACCENT_TOKEN: Record<GameAccent, string> = {
  green: 'var(--g-success)',
  cyan: 'var(--g-success)',
  blue: 'var(--g-success)',
  gold: 'var(--g-success)',
  yellow: 'var(--g-success)',
  pink: 'var(--g-success)',
  purple: 'var(--g-success)',
  red: 'var(--g-success)',
};

interface RulesDialogProps {
  rules: GameRules;
  open: boolean;
  onClose: () => void;
}

/** "How to play" dialog. Takes the rules directly (no registry lookup). */
export function RulesDialog({ rules, open, onClose }: RulesDialogProps) {
  const accent = ACCENT_TOKEN[rules.accent];
  return (
    <GameModal
      open={open}
      onClose={onClose}
      size="lg"
      title={
        <span className="flex items-center gap-3">
          <span
            className="flex size-9 items-center justify-center rounded-(--g-radius) bg-(--g-surface-3) [&_svg]:size-5"
            style={{ color: accent }}
          >
            <InfoIcon />
          </span>
          <span className="flex flex-col gap-1 leading-none">
            <span className="font-(family-name:--g-font-body) text-(length:--g-text-2xs) font-bold uppercase tracking-[0.06em] text-(--g-muted)">
              How to play
            </span>
            <span style={{ color: accent }}>{rules.title}</span>
          </span>
        </span>
      }
    >
      <div className="flex flex-col gap-4">
        <GameParagraph variant="hint">{rules.tagline}</GameParagraph>
        {rules.sections.map((section) => (
          <section
            key={section.heading}
            className="rounded-(--g-radius) border border-(--g-border) bg-(--g-surface-2)/60 px-4 py-3.5"
          >
            <GameHeading
              as="h3"
              variant="eyebrow"
              className="mb-3 flex items-center gap-2 text-(--g-fg)/80"
            >
              <span className="size-1.5 rounded-full" style={{ background: accent }} />
              {section.heading}
            </GameHeading>

            {section.bullets ? (
              <ul className="flex flex-col gap-1.5">
                {section.bullets.map((b, i) => (
                  <li key={i} className="flex gap-2.5 text-(length:--g-text-sm) leading-relaxed text-(--g-fg)/75">
                    <span aria-hidden className="mt-2 size-1 shrink-0 rounded-full bg-(--g-muted)" />
                    <span className="min-w-0">{b}</span>
                  </li>
                ))}
              </ul>
            ) : null}

            {section.payouts ? (
              <ul className="flex flex-col divide-y divide-(--g-border)">
                {section.payouts.map((p, i) => (
                  <li
                    key={i}
                    className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0"
                  >
                    <span className="text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))] text-(--g-fg)/75">{p.label}</span>
                    <span className="text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-bold tabular-nums" style={{ color: accent }}>
                      {p.value}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}

            {section.note ? (
              <GameParagraph variant="caption" className="mt-3 border-t border-(--g-border) pt-3 italic">
                {section.note}
              </GameParagraph>
            ) : null}
          </section>
        ))}
      </div>
    </GameModal>
  );
}
