import type { ComponentType } from 'react';

export type GameBadge = 'new' | 'hot' | 'popular';
export type GameAccent =
  | 'green'
  | 'cyan'
  | 'gold'
  | 'pink'
  | 'purple'
  | 'red'
  | 'blue'
  | 'yellow';

export interface RuleSection {
  heading: string;
  bullets?: string[];
  payouts?: { label: string; value: string }[];
  note?: string;
}

export interface GameRules {
  title: string;
  tagline: string;
  accent: GameAccent;
  sections: RuleSection[];
}

export interface UnifiedRound {
  id: string;
  gameId: string;
  gameName: string;
  bet: number;
  multiplier: number;
  outcome: 'win' | 'loss' | 'push';
  payout: number;
  timestamp: number;
  serverSeed?: string;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
}

export interface GameDefinition {
  id: string;
  name: string;
  description: string;
  tag: string;
  subtitle: string;
  Content: ComponentType;
  rules: GameRules;
  useHistory: () => UnifiedRound[];

  badge?: GameBadge;
  featured?: boolean;
  accentGradient?: string;
  accent?: GameAccent;
  Thumbnail?: ComponentType<{ className?: string }>;
  price?: string;
  originalPrice?: string;
  isDemo?: boolean;
  FairResultView?: ComponentType<{ result: any; roundDetails?: any; seeds?: any }>;
}
