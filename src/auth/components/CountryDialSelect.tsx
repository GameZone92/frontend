import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Button } from '@shared/components/ui';
import { COUNTRIES, countryFor } from '../countries';

interface CountryDialSelectProps {
  countryCode: string;
  onChange: (code: string) => void;
}

/** Dial-code picker rendered as the phone input's prefix. */
export function CountryDialSelect({
  countryCode,
  onChange,
}: CountryDialSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);

  const selected = countryFor(countryCode);

  const close = () => {
    setOpen(false);
    setQuery('');
  };

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        close();
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open]);

  useEffect(() => {
    if (open) searchRef.current?.focus();
  }, [open]);

  const filtered = query
    ? COUNTRIES.filter(
        (c) =>
          c.name.toLowerCase().includes(query.toLowerCase()) ||
          c.dial.includes(query) ||
          c.code.toLowerCase().includes(query.toLowerCase()),
      )
    : COUNTRIES;

  return (
    <div ref={ref} className="relative -ml-1 inline-flex">
      <Button
        type="button"
        variant="ghost"
        size="none"
        onClick={() => (open ? close() : setOpen(true))}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="gap-1 px-1.5 py-1 text-sm font-semibold text-foreground"
      >
        <span>{selected.dial}</span>
        <ChevronDown
          aria-hidden
          className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </Button>

      {open ? (
        <div className="absolute left-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-lg border border-border bg-card shadow-2xl">
          <div className="border-b border-border p-2">
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search country or code…"
              className="h-10 w-full rounded-md border border-border bg-secondary px-3 text-sm font-normal text-foreground outline-none placeholder:text-muted-foreground/60 focus:border-primary"
            />
          </div>
          <ul role="listbox" className="max-h-56 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <li className="px-3 py-2 text-xs text-muted-foreground">
                No matches.
              </li>
            ) : (
              filtered.map((c) => {
                const isActive = c.code === selected.code;
                return (
                  <li key={c.code}>
                    <Button
                      type="button"
                      variant="ghost"
                      size="none"
                      onClick={() => {
                        onChange(c.code);
                        close();
                      }}
                      role="option"
                      aria-selected={isActive}
                      className={[
                        'w-full justify-between gap-3 rounded-none px-3 py-1.5 text-sm font-normal',
                        isActive ? 'text-success' : 'text-foreground',
                      ].join(' ')}
                    >
                      <span className="truncate">{c.name}</span>
                      <span className="ml-3 shrink-0 font-mono text-xs text-muted-foreground">
                        {c.dial}
                      </span>
                    </Button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
