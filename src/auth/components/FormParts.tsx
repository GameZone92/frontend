import { Eye, EyeOff } from 'lucide-react';
import { Button, Paragraph } from '@shared/components/ui';
import { passwordStrength } from '@shared/store/authStore';

export function PasswordVisibilityToggle({
  visible,
  onToggle,
}: {
  visible: boolean;
  onToggle: () => void;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      onClick={onToggle}
      aria-label={visible ? 'Hide password' : 'Show password'}
      title={visible ? 'Hide password' : 'Show password'}
      className="text-muted-foreground"
    >
      {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
    </Button>
  );
}

const STRENGTH_LABELS = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong'] as const;
const STRENGTH_BARS = [
  'bg-destructive',
  'bg-destructive/80',
  'bg-gold',
  'bg-info',
  'bg-success',
] as const;
const STRENGTH_TEXT = [
  'text-destructive',
  'text-destructive/80',
  'text-gold',
  'text-info',
  'text-success',
] as const;

export function PasswordStrengthMeter({ value }: { value: string }) {
  if (!value) return null;
  const score = passwordStrength(value);
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={[
              'h-1 flex-1 rounded-full transition-colors',
              i < score ? STRENGTH_BARS[score] : 'bg-border',
            ].join(' ')}
          />
        ))}
      </div>
      <Paragraph
        variant="caption"
        className="flex items-center justify-between"
      >
        <span>Strength</span>
        <span className={STRENGTH_TEXT[score]}>{STRENGTH_LABELS[score]}</span>
      </Paragraph>
    </div>
  );
}

/** Form-level error banner shared by both forms. */
export function FormError({ children }: { children: string }) {
  return (
    <Paragraph
      variant="small"
      tone="destructive"
      role="alert"
      className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-center"
    >
      {children}
    </Paragraph>
  );
}
