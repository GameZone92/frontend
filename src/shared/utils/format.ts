import { DateTime } from 'luxon';

export function formatMoney(value: number | null | undefined): string {
  const num = Number(value);
  if (Number.isNaN(num)) return '0.00';
  return num.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatMultiplier(value: number | null | undefined): string {
  const num = Number(value);
  if (Number.isNaN(num)) return '0.00x';
  return `${num.toFixed(2)}x`;
}

export function uid(): string {
  return (
    Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)
  );
}

export function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export function formatDateTime(val: string): string {
  const formatted = DateTime.fromISO(val).toLocal().toFormat("dd LLL yyyy, hh:mm a");
  return formatted;
}
