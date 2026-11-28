import {
  useRef,
  useEffect,
  useId,
  type KeyboardEvent,
} from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@shared/lib/cn';

export interface OptionsListOption<T extends string = string> {
  value: T;
  label: string;
}

interface OptionsListProps<T extends string = string> {
  /** Muted prefix shown before the current value, e.g. "Sort by" or "Category". */
  label: string;
  open: boolean;
  setOpen: (open: boolean) => void;
  options: readonly OptionsListOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Additional class names on the trigger element. */
  className?: string;
  /** id forwarded to the listbox for aria wiring. */
  id?: string;
  /** Whether the dropdown trigger is disabled. */
  disabled?: boolean;
}

/**
 * OptionsList – a lightweight, design-system-native dropdown.
 *
 * Renders as a compact trigger pill (label + current selection + chevron)
 * that opens a floating panel of selectable options when clicked.
 * Active option is highlighted with a check mark.
 *
 * Styling lives entirely in CSS classes (`.options-list-*`) so it inherits
 * all design-system tokens without a single inline style.
 */
export function OptionsList<T extends string = string>({
  label,
  open,
  setOpen,
  options,
  value,
  onChange,
  className,
  id,
  disabled,
}: OptionsListProps<T>) {
  // const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const generatedId = useId();
  const listboxId = id ?? `options-list-${generatedId}`;

  /* ── Close on outside click or Escape ─────────────────────────────── */
  useEffect(() => {
    if (!open) return;

    const handlePointer = (e: PointerEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('pointerdown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  /* ── Focus first item when panel opens ────────────────────────────── */
  useEffect(() => {
    if (open) {
      const active = listRef.current?.querySelector<HTMLElement>(
        '[aria-selected="true"]',
      );
      (active ?? listRef.current?.querySelector<HTMLElement>('[role="option"]'))
        ?.focus();
    }
  }, [open]);

  /* ── Keyboard navigation inside the list ──────────────────────────── */
  const handleListKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const items = Array.from(
      listRef.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? [],
    );
    const idx = items.indexOf(document.activeElement as HTMLElement);

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      items[(idx + 1) % items.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      items[(idx - 1 + items.length) % items.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      items[items.length - 1]?.focus();
    }
  };

  const select = (v: T) => {
    onChange(v);
    setOpen(false);
  };

  return (
    <div
      ref={containerRef}
      className={cn('options-list-root', className)}
      data-open={open || undefined}
    >
      {/* ── Trigger button ───────────────────────────────────────────── */}
      <button
        type="button"
        disabled={disabled}
        className={cn(
          'options-list-trigger rounded-(--g-radius)',
          disabled && 'cursor-not-allowed opacity-50 pointer-events-none',
        )}
        onClick={() => {
          if (!disabled) {
            setOpen(!open);
          }
        }}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listboxId}
      >
        {label && <span className="options-list-trigger-label">{label}</span>}
        <span className="options-list-trigger-value">
          {options.find((o) => o.value === value)?.label || value}
        </span>
        <ChevronDown className="options-list-trigger-chevron" aria-hidden />
      </button>

      {/* ── Dropdown panel ──────────────────────────────────────────── */}
      {open && (
        <ul
          ref={listRef}
          id={listboxId}
          role="listbox"
          aria-label={label}
          className="options-list-panel z-50"
          onKeyDown={handleListKey}
        >
          {options.map((o) => {
            const active = o.value === value;
            return (
              <li
                key={o.value}
                role="option"
                aria-selected={active}
                tabIndex={0}
                className={cn('options-list-item', active && 'options-list-item--active')}
                onClick={() => select(o.value as T)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    select(o.value as T);
                  }
                }}
              >
                <span className="options-list-item-label">{o.label}</span>
                {active && (
                  <Check
                    className="options-list-item-check"
                    aria-hidden
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
