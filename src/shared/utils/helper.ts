export function startCase(str: string): string {
  return (str || "")
    .replace(/[-_]/g, " ")
    .replace(/(?<!['’])\b\w/g, (c) => c.toUpperCase());
}