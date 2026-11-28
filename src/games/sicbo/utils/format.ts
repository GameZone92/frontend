/** "$10", "$2.5", "$1.5k": what fits on a chip or a badge. */
export function compactMoney(value: number): string {
  if (value >= 1_000_000) return `$${Number((value / 1_000_000).toFixed(2))}M`;
  if (value >= 1_000) return `$${Number((value / 1_000).toFixed(2))}k`;
  return `$${Number(value.toFixed(2))}`;
}
