import { describe, expect, it } from 'vitest';
import { GAME_STATES, GameStateManager, InvalidTransitionError, TRANSITIONS } from '../engine/stateMachine';

describe('GameStateManager', () => {
  it('starts IDLE and follows a full base spin', () => {
    const m = new GameStateManager();
    const seen: string[] = [];
    m.subscribe((next) => seen.push(next));
    m.transition('SPINNING');
    m.transition('STOPPING');
    m.transition('WIN_PRESENTATION');
    m.transition('IDLE');
    expect(seen).toEqual(['SPINNING', 'STOPPING', 'WIN_PRESENTATION', 'IDLE']);
  });

  it('only allows the listed moves', () => {
    for (const from of GAME_STATES) {
      for (const to of GAME_STATES) {
        const m = new GameStateManager(from);
        expect(m.canTransition(to)).toBe(TRANSITIONS[from].includes(to));
      }
    }
  });

  it.each([
    ['IDLE', 'STOPPING'],
    ['SPINNING', 'SPINNING'],
    ['SPINNING', 'IDLE'],
    ['FREE_SPINS_INTRO', 'SPINNING'],
    ['FREE_SPINS_INTRO', 'IDLE'],
    ['BONUS_RESULT', 'SPINNING'],
  ] as const)('refuses %s → %s', (from, to) => {
    const m = new GameStateManager(from);
    expect(() => m.transition(to)).toThrow(InvalidTransitionError);
    expect(m.state).toBe(from);
  });
});
