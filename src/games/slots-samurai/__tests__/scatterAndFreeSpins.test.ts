import { describe, expect, it } from 'vitest';
import { SLOT_CONFIG } from '../engine/config';
import { awardFreeSpins, consumeFreeSpin, expectedFreeSpins, startFreeSpins } from '../engine/freeSpins';
import { cryptoRandom } from '../engine/rng';
import { detectScatters } from '../engine/scatter';
import { SlotSession } from '../engine/session';
import { DEAD_GRID, FakeWallet, ScriptedEngine, grid } from './helpers';

const FS = SLOT_CONFIG.freeSpins;
const SCATTER_GRID = grid('A S Q K J', 'K J S Q T', 'Q T K S A');
const WIN_GRID = grid('R R R A Q', 'K K K K T', 'Q J T J A'); // 141 × line bet

/** Plays one spin through every state until the session waits again. */
function play(session: SlotSession, bet = 2) {
  const round = session.spin(bet, cryptoRandom);
  session.beginStopping();
  session.settleReels();
  if (session.state === 'WIN_PRESENTATION') session.finishPresentation();
  return round;
}

describe('Scatter detection', () => {
  it('counts Scatters on reels 2, 3 and 4 only', () => {
    expect(detectScatters(SCATTER_GRID, SLOT_CONFIG.scatter)).toMatchObject({ count: 3, triggered: true });
    expect(detectScatters(SCATTER_GRID, SLOT_CONFIG.scatter).cells).toEqual([
      [1, 0],
      [2, 1],
      [3, 2],
    ]);
  });

  it('ignores Scatters on reels 1 and 5', () => {
    const g = grid('S S Q K S', 'K J A Q T', 'Q T K S A');
    expect(detectScatters(g, SLOT_CONFIG.scatter)).toMatchObject({ count: 2, triggered: false });
  });

  it('needs all three qualifying Scatters', () => {
    const g = grid('A S Q K J', 'K J A Q T', 'Q T K S A');
    expect(detectScatters(g, SLOT_CONFIG.scatter).triggered).toBe(false);
    expect(detectScatters(DEAD_GRID, SLOT_CONFIG.scatter).count).toBe(0);
  });
});

describe('Free Spins activation', () => {
  it('awards 10 free spins at the triggering bet, after the win is shown', () => {
    const wallet = new FakeWallet(100);
    const session = new SlotSession({ engine: new ScriptedEngine().push(SCATTER_GRID), wallet });
    session.spin(4, cryptoRandom);
    expect(session.snapshot().pending).toEqual([{ kind: 'freeSpins', bet: 4 }]);
    session.beginStopping();
    session.settleReels();
    expect(session.state).toBe('FREE_SPINS_INTRO');

    const fs = session.startFreeSpins();
    expect(fs).toMatchObject({ bet: 4, awarded: 10, remaining: 10, played: 0 });
    expect(session.state).toBe('FREE_SPINS');
    expect(session.snapshot().mode).toBe('free');
  });

  it('plays free spins without touching the balance and doubles their wins', () => {
    const wallet = new FakeWallet(100);
    const engine = new ScriptedEngine().push(SCATTER_GRID, WIN_GRID, ...Array(9).fill(DEAD_GRID));
    const session = new SlotSession({ engine, wallet });
    play(session, 4);
    session.startFreeSpins();
    const balanceAtStart = wallet.balance;

    const first = play(session, 999); // the bet argument is ignored during free spins
    expect(first).toMatchObject({ mode: 'free', bet: 4, cost: 0, freeSpin: { index: 1, awarded: 10 } });
    expect(first.win).toBe(28.2); // 141 × $0.10 × 2
    expect(wallet.balance).toBe(balanceAtStart + 28.2);
    expect(wallet.deducted).toEqual([4]);

    for (let i = 0; i < 9; i++) play(session);
    expect(session.state).toBe('BONUS_RESULT');
    const result = session.snapshot().result;
    expect(result?.kind).toBe('freeSpins');
    expect(result?.kind === 'freeSpins' && result.state).toMatchObject({ played: 10, remaining: 0, totalWin: 28.2 });

    session.closeResult();
    expect(session.state).toBe('IDLE');
    expect(session.snapshot()).toMatchObject({ mode: 'base', freeSpins: null, sequenceWin: 28.2 });
  });
});

describe('Free Spins retrigger', () => {
  it('adds 10 more spins when three Scatters land during the round', () => {
    const engine = new ScriptedEngine().push(SCATTER_GRID, SCATTER_GRID, ...Array(19).fill(DEAD_GRID));
    const session = new SlotSession({ engine, wallet: new FakeWallet(100) });
    play(session);
    session.startFreeSpins();
    const retrigger = play(session);
    expect(retrigger.retriggerAdded).toBe(10);
    expect(retrigger.freeSpin).toEqual({ index: 1, awarded: 20 });
    expect(session.snapshot().freeSpins).toMatchObject({ awarded: 20, remaining: 19, retriggers: 1 });
    // No new intro: the round just carries on.
    expect(session.state).toBe('FREE_SPINS');
  });
});

describe('180 free spins maximum', () => {
  it('never awards more than 180 spins in one round', () => {
    const engine = new ScriptedEngine().push(...Array(181).fill(SCATTER_GRID));
    const session = new SlotSession({ engine, wallet: new FakeWallet(100) });
    play(session);
    session.startFreeSpins();
    let spins = 0;
    while (session.state === 'FREE_SPINS') {
      play(session);
      spins++;
      expect(session.snapshot().freeSpins!.awarded).toBeLessThanOrEqual(FS.max);
    }
    expect(spins).toBe(180);
    const result = session.snapshot().result;
    expect(result?.kind === 'freeSpins' && result.state).toMatchObject({
      awarded: 180,
      played: 180,
      // 17 retriggers reach 180; the other 163 spins each forfeited 10.
      forfeited: (180 - 17) * 10,
    });
  });

  it('caps the pure award helper too', () => {
    let fs = startFreeSpins(1, FS);
    for (let i = 0; i < 30; i++) fs = awardFreeSpins(fs, FS.retrigger, FS).state;
    expect(fs.awarded).toBe(180);
    expect(fs.remaining).toBe(180);
    const capped = awardFreeSpins(fs, 10, FS);
    expect(capped.added).toBe(0);
  });

  it('refuses to consume a spin that is not there', () => {
    const fs = { ...startFreeSpins(1, FS), remaining: 0 };
    expect(() => consumeFreeSpin(fs)).toThrow(RangeError);
  });

  it('computes the expected length of a round under the cap', () => {
    expect(expectedFreeSpins(0, FS)).toBe(10);
    expect(expectedFreeSpins(1, FS)).toBe(180);
    const p = 0.05;
    // Without a cap a round would average 10 / (1 − 10p) = 20 spins; the cap only trims it.
    expect(expectedFreeSpins(p, FS)).toBeLessThan(20);
    expect(expectedFreeSpins(p, FS)).toBeGreaterThan(19);
  });
});
