import { GameParagraph, formatMultiplier, type FairFrameProps } from '../../core';
import {
  RouletteBackdrop,
  RouletteOverlay,
  RouletteScene,
  type ScenePhase,
} from '../components/RouletteScene';
import {
  bulletsLabel,
  marksFrom,
  offeredMultiplier,
  restRotation,
  roundMultiplier,
  multiplierOf,
  shotsLabel,
} from '../utils/russianRoulette';
import type { RouletteFairResult } from './index';

/** Static picture of a round: the scene as it ended, the cylinder fully revealed with every shot numbered. */
export function RussianRouletteFairFrame({ snapshot }: FairFrameProps<RouletteFairResult>) {
  const { bullets, layout, shooters } = snapshot.result;
  const marks = marksFrom(layout, shooters);
  const last = marks[marks.length - 1];
  const shot = last ? { key: 0, shooter: last.shooter, chamber: marks.length - 1, fired: last.fired } : null;
  const phase: ScenePhase = shot ? 'settled' : 'idle';
  const enemyDown = !!last?.fired && last.shooter === 'enemy';
  const youHit = !!last?.fired && last.shooter === 'player';

  return (
    <div className="flex w-full max-w-[560px] flex-col items-center gap-3">
      <div className="relative w-full overflow-hidden rounded-(--g-radius) bg-(--g-stage)">
        <RouletteBackdrop />
        <RouletteScene
          phase={phase}
          bullets={bullets}
          marks={marks}
          revealed={layout}
          shot={shot}
          rotation={restRotation(Math.max(0, marks.length - 1))}
          spinMs={0}
          multiplier={offeredMultiplier(bullets, marks)}
        />
        <RouletteOverlay phase={phase} shot={shot} />
      </div>
      <GameParagraph variant="hint" className="text-center">
        {bulletsLabel(bullets)} · {shotsLabel(marks.length)} ·{' '}
        {enemyDown
          ? `the enemy was shot, paid ${formatMultiplier(roundMultiplier(multiplierOf(bullets, marks)))}`
          : youHit
            ? 'you were shot'
            : 'round not finished'}
      </GameParagraph>
    </div>
  );
}
