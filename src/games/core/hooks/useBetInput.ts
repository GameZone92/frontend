import { useState } from 'react';

/**
 * Keeps a free-text input in sync with a numeric store value: typing updates
 * the store when the text is a valid number, and store changes (½, 2×, quick
 * amounts) overwrite the text.
 */
export function useNumberText(
  value: number,
  onValue: (n: number) => void,
  {
    format = (n: number) => String(n),
    accept = (n: number) => Number.isFinite(n) && n >= 0,
  }: { format?: (n: number) => string; accept?: (n: number) => boolean } = {},
) {
  const [text, setText] = useState(format(value));
  const [prev, setPrev] = useState(value);
  if (prev !== value) {
    setPrev(value);
    setText(format(value));
  }

  const onText = (v: string) => {
    setText(v);
    const n = Number(v);
    if (accept(n)) onValue(n);
  };

  return [text, onText] as const;
}
