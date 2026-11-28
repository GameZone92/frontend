import {
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';

import { cn } from '../lib/cn';
import { SkinRootContext } from '../skin';
import { gameInputVariants } from './GameInput';
import { ChevronDownIcon } from './icons';

/** Gap between the trigger and the option list, in px. */
const LIST_GAP = 6;

/**
 * Vertical area a popup inside `el` can show in: the viewport minus what the page
 * says is covered (`scroll-padding`, e.g. a sticky site header), narrowed by every
 * ancestor that clips overflow.
 */
function visibleBounds(el: HTMLElement): { top: number; bottom: number } {
  const page = getComputedStyle(document.documentElement);
  let top = parseFloat(page.scrollPaddingTop) || 0;
  let bottom = window.innerHeight - (parseFloat(page.scrollPaddingBottom) || 0);
  for (
    let node: HTMLElement | null = el;
    node && node !== document.body;
    node = node.parentElement
  ) {
    if (getComputedStyle(node).overflowY !== 'visible') {
      const rect = node.getBoundingClientRect();
      top = Math.max(top, rect.top);
      bottom = Math.min(bottom, rect.bottom);
    }
  }
  return { top, bottom };
}

export interface GameDropdownOption<T extends string = string> {
  value: T;
  label: ReactNode;
  /** Muted text at the right of the option (e.g. "Max 50x"). */
  hint?: ReactNode;
  disabled?: boolean;
}

export interface GameDropdownProps<T extends string = string> {
  label?: ReactNode;
  options: ReadonlyArray<GameDropdownOption<T>>;
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
  className?: string;
  'aria-label'?: string;
}

/**
 * Custom select on the games input surface: same trigger as `GameInput`, with
 * a themed option list instead of the browser's native popup. Keyboard:
 * arrows / Home / End move, Enter / Space pick, Escape / Tab close.
 */
export function GameDropdown<T extends string = string>({
  label,
  options,
  value,
  onChange,
  disabled = false,
  className,
  'aria-label': ariaLabel,
}: GameDropdownProps<T>) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  /** Zero-size marker at (0, 0) of the list's containing block, to measure its origin. */
  const originRef = useRef<HTMLSpanElement>(null);
  // The game root (outside the frame plate, whose `overflow-hidden` would cut the
  // list off at the bottom of the controls on mobile). It still carries the theme.
  const portalRoot = useContext(SkinRootContext);
  const [placement, setPlacement] = useState<'bottom' | 'top'>('bottom');
  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    width: number;
  } | null>(null);
  const isOpen = open && !disabled;
  const selectedIndex = options.findIndex((o) => o.value === value);

  /**
   * Places the list under the trigger, or above it when there is not enough
   * visible room below. Coordinates are relative to the list's containing block,
   * so the list scrolls with the page instead of drifting off the trigger.
   */
  const position = useCallback(() => {
    const button = buttonRef.current;
    const list = listRef.current;
    const marker = originRef.current;
    if (!button || !list || !marker) return;
    const trigger = button.getBoundingClientRect();
    const bounds = visibleBounds(list.parentElement ?? button);
    const height = list.offsetHeight;
    const spaceBelow = bounds.bottom - trigger.bottom;
    const spaceAbove = trigger.top - bounds.top;
    const up = spaceBelow < height + LIST_GAP && spaceAbove > spaceBelow;

    const origin = marker.getBoundingClientRect();
    setPlacement(up ? 'top' : 'bottom');
    setCoords({
      top:
        (up ? trigger.top - LIST_GAP - height : trigger.bottom + LIST_GAP) -
        origin.top,
      left: trigger.left - origin.left,
      width: trigger.width,
    });
  }, []);

  // Before paint, so the list never flashes in the wrong spot; again on scroll
  // (it flips to whichever side is visible) and on resize.
  useLayoutEffect(() => {
    if (!isOpen) return;
    position();
    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(position);
    };
    window.addEventListener('scroll', schedule, true);
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule, true);
      window.removeEventListener('resize', schedule);
    };
  }, [isOpen, position]);

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      // The list is portaled outside `rootRef`, so check it separately.
      if (
        !rootRef.current?.contains(target) &&
        !listRef.current?.contains(target)
      )
        setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [isOpen]);

  const openList = () => {
    setActive(selectedIndex);
    setOpen(true);
  };

  const choose = (index: number) => {
    const option = options[index];
    if (!option || option.disabled) return;
    onChange(option.value);
    setOpen(false);
    buttonRef.current?.focus();
  };

  /** Next enabled option from `from` in direction `step`, wrapping round. */
  const move = (from: number, step: 1 | -1) => {
    for (let i = 1; i <= options.length; i += 1) {
      const next = (from + step * i + options.length * 2) % options.length;
      if (!options[next]?.disabled) return next;
    }
    return from;
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!isOpen) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
        event.preventDefault();
        openList();
      }
      return;
    }
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setActive((i) => move(i, 1));
        break;
      case 'ArrowUp':
        event.preventDefault();
        setActive((i) => move(i, -1));
        break;
      case 'Home':
        event.preventDefault();
        setActive(move(-1, 1));
        break;
      case 'End':
        event.preventDefault();
        setActive(move(options.length, -1));
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        choose(active);
        break;
      case 'Escape':
        event.preventDefault();
        setOpen(false);
        break;
      case 'Tab':
        setOpen(false);
        break;
    }
  };

  const optionList = (
    <>
      <span
        ref={originRef}
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 size-0"
      />
      <AnimatePresence>
        {isOpen ? (
          <motion.ul
            ref={listRef}
            id={`${id}-list`}
            role="listbox"
            aria-labelledby={label ? `${id}-label` : undefined}
            initial={{ opacity: 0, y: placement === 'top' ? 4 : -4 }}
            animate={{ opacity: 1, y: 0 }}
            // While it fades out the list still covers what's below (e.g. the Bet
            // button); let clicks through so they don't pick an option instead.
            exit={{
              opacity: 0,
              y: placement === 'top' ? 4 : -4,
              pointerEvents: 'none',
            }}
            transition={{ duration: 0.12 }}
            style={{
              top: coords?.top ?? 0,
              left: coords?.left ?? 0,
              width: coords?.width,
              visibility: coords ? undefined : 'hidden',
            }}
            className="absolute z-30 flex flex-col gap-0.5 rounded-(--g-radius) border border-(--g-border) bg-(--g-surface) p-1 shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
          >
            {options.map((option, index) => {
              const isSelected = index === selectedIndex;
              return (
                <li
                  key={option.value}
                  id={`${id}-option-${index}`}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={option.disabled || undefined}
                  onPointerEnter={() => setActive(index)}
                  // Keep focus on the trigger so the keyboard keeps working.
                  onPointerDown={(event) => event.preventDefault()}
                  onClick={() => choose(index)}
                  className={cn(
                    'flex h-9 cursor-pointer items-center gap-2 rounded-[6px] px-2.5 text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))] font-semibold transition-colors duration-100',
                    index === active ? 'bg-(--g-surface-2)' : 'bg-transparent',
                    option.disabled && 'cursor-not-allowed opacity-50',
                  )}
                >
                  <span className="min-w-0 flex-1 truncate">
                    {option.label}
                  </span>
                </li>
              );
            })}
          </motion.ul>
        ) : null}
      </AnimatePresence>
    </>
  );

  return (
    <div ref={rootRef} className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      {label ? (
        <span
          id={`${id}-label`}
          className="text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold text-(--g-muted)"
        >
          {label}
        </span>
      ) : null}
      <div className="relative">
        <button
          ref={buttonRef}
          id={`${id}-button`}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={`${id}-list`}
          aria-labelledby={label ? `${id}-label ${id}-button` : undefined}
          aria-label={label ? undefined : ariaLabel}
          aria-activedescendant={isOpen && active >= 0 ? `${id}-option-${active}` : undefined}
          disabled={disabled}
          onClick={() => (isOpen ? setOpen(false) : openList())}
          onKeyDown={onKeyDown}
          className={cn(
            gameInputVariants({ variant: 'default' }),
            'w-full cursor-pointer justify-between pr-3 text-left outline-none focus-visible:border-(--g-primary) disabled:cursor-not-allowed disabled:opacity-60',
            isOpen && 'border-(--g-primary)',
          )}
        >
          <span className="min-w-0 truncate text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))] font-semibold text-(--g-fg)">
            {options[selectedIndex]?.label}
          </span>
          <ChevronDownIcon
            className={cn('shrink-0 text-(--g-muted) transition-transform duration-150', isOpen && 'rotate-180')}
          />
        </button>

        {portalRoot ? createPortal(optionList, portalRoot) : optionList}
      </div>
    </div>
  );
}
