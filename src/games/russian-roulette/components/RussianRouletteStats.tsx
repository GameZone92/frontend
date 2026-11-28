import { useMemo } from 'react';
import { StatTile, StatsPanel, formatMultiplier } from '../../core';
import { useRouletteRounds } from '../history';
import { useRussianRouletteStore } from '../store/russianRouletteStore';
import {
  bulletsLabel,
  offeredMultiplier,
  risk,
  riskLabel,
  shotsLabel,
  survivedCount,
} from '../utils/russianRoulette';

export function RussianRouletteStats() {
  const bullets = useRussianRouletteStore((s) => s.bullets);
  const shots = useRussianRouletteStore((s) => s.shots);
  const status = useRussianRouletteStore((s) => s.status);
  const rounds = useRouletteRounds();

  const { wins, best } = useMemo(
    () => ({
      wins: rounds.filter((r) => r.outcome === 'win').length,
      best: rounds.reduce((m, r) => Math.max(m, r.multiplier), 0),
    }),
    [rounds],
  );

  // Between rounds the next one starts from a fresh cylinder.
  const inRound = status !== 'idle';
  const live = inRound ? shots : [];
  const taken = live.length;

  return (
    <StatsPanel live={inRound}>
      <StatTile
        label="Multiplier"
        value={formatMultiplier(offeredMultiplier(bullets, live))}
        tone="success"
        hint={`${bulletsLabel(bullets)} · edge 3%`}
      />
      <StatTile
        label="Next shot risk"
        value={`${(risk(bullets, taken) * 100).toFixed(2)}%`}
        tone="info"
        hint={`${riskLabel(bullets, taken)} · rises as chambers are used`}
      />
      <StatTile
        label="Survived"
        value={String(survivedCount(live))}
        tone={survivedCount(live) > 0 ? 'gold' : 'muted'}
        hint={inRound ? `${shotsLabel(taken)} fired` : 'This round'}
      />
      <StatTile
        label="Best ever"
        value={best > 0 ? formatMultiplier(best) : '—'}
        tone={best > 0 ? 'accent' : 'muted'}
        hint={rounds.length > 0 ? `${wins} win${wins === 1 ? '' : 's'} in ${rounds.length}` : 'No rounds yet'}
      />
    </StatsPanel>
  );
}
