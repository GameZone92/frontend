export const PROVABLY_FAIR_BASE = '/provably-fair';

export const PROVABLY_FAIR_TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'verify', label: 'Verification' },
  { id: 'seeds', label: 'Seeds' },
] as const;

export type ProvablyFairTab = (typeof PROVABLY_FAIR_TABS)[number]['id'];

export const DEFAULT_PROVABLY_FAIR_TAB: ProvablyFairTab = 'overview';

export function isProvablyFairTab(value: string | undefined): value is ProvablyFairTab {
  return PROVABLY_FAIR_TABS.some((t) => t.id === value);
}

export function provablyFairPath(tab: ProvablyFairTab): string {
  return `${PROVABLY_FAIR_BASE}/${tab}`;
}
