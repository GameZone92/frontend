// Built once: `toLocaleString` with options builds a new formatter on every call, which shows up
// when a history table re-renders.
const MONEY = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const TIME = new Intl.DateTimeFormat('en-US', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

export function formatMoney(value: number): string {
  return MONEY.format(value);
}

export function formatMultiplier(value: number): string {
  return `${value.toFixed(2)}x`;
}

export function uid(): string {
  return (
    Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)
  );
}

export function formatTime(ts: number): string {
  const d = new Date(ts);
  // `format` throws on an invalid date where `toLocaleTimeString` returned 'Invalid Date'.
  return Number.isNaN(d.getTime()) ? 'Invalid Date' : TIME.format(d);
}

/** `07 Oct 2026, 03:04 PM` in local time (ISO string input). */
export function formatDateTime(val: string): string {
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return val;
  const day = String(d.getDate()).padStart(2, '0');
  const month = d.toLocaleString('en-US', { month: 'short' });
  const time = d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `${day} ${month} ${d.getFullYear()}, ${time}`;
}
