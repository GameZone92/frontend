import { describe, expect, it } from 'vitest';
import { SLOT_CONFIG } from '../engine/config';
import { cryptoRandom, seededRandom } from '../engine/rng';
import { SlotError, SlotSession } from '../engine/session';
import { SlotEngine } from '../engine/slotEngine';
import { applySpin, emptyStats, totalsOf } from '../engine/stats';
import { DEAD_GRID, FakeWallet, ScriptedEngine, grid } from './helpers';

const WIN_GRID = grid('R R R A Q', 'K K K K T', 'Q J T J A'); // 141 × line bet

const codeOf = (fn: () => unknown): string | undefined => {
  try {
    fn();
  } catch (err) {
    return err instanceof SlotError ? err.code : 'OTHER';
  }
  return undefined;
};

describe('balance deduction', () => {
  it('deducts the bet when the spin starts and credits the win when the reels stop', () => {
    const wallet = new FakeWallet(50);
    const session = new SlotSession({ engine: new ScriptedEngine().push(WIN_GRID), wallet });
    const round = session.spin(4, cryptoRandom);
    expect(wallet.balance).toBe(46);
    expect(round).toMatchObject({ bet: 4, cost: 4, win: 14.1, credited: false });
    session.beginStopping();
    expect(wallet.balance).toBe(46); // nothing credited while the reels are still turning
    session.settleReels();
    expect(wallet.balance).toBe(60.1);
    expect(session.state).toBe('WIN_PRESENTATION');
    session.finishPresentation();
    expect(session.state).toBe('IDLE');
    expect(session.snapshot()).toMatchObject({ lastWin: 14.1, sequenceWin: 14.1 });
  });

  it('a losing spin only costs the bet', () => {
    const wallet = new FakeWallet(10);
    const session = new SlotSession({ engine: new ScriptedEngine().push(DEAD_GRID), wallet });
    session.spin(2, cryptoRandom);
    session.beginStopping();
    session.settleReels();
    expect(session.state).toBe('IDLE');
    expect(wallet.balance).toBe(8);
    expect(wallet.credited).toEqual([]);
  });

  it('keeps the books balanced over many real spins', { timeout: 20_000 }, () => {
    const wallet = new FakeWallet(1_000_000);
    const session = new SlotSession({ engine: new SlotEngine(SLOT_CONFIG), wallet });
    const random = seededRandom(5);
    let stats = emptyStats();
    for (let i = 0; i < 500; i++) {
      if (session.state === 'IDLE') {
        const r = session.spin(2, random);
        session.beginStopping();
        stats = applySpin(stats, session.settleReels());
        expect(r.cost).toBe(2);
      }
      // Skip features in this test: drop straight back to the base game.
      while (session.state !== 'IDLE') {
        if (session.state === 'WIN_PRESENTATION') session.finishPresentation();
        else if (session.state === 'FREE_SPINS_INTRO') session.startFreeSpins();
        else if (session.state === 'BONUS_RESULT') session.closeResult();
        else if (session.state === 'FREE_SPINS') {
          session.spin(0, random);
          session.beginStopping();
          stats = applySpin(stats, session.settleReels());
        }
      }
    }
    const totals = totalsOf(stats);
    expect(stats.base.spins).toBe(500);
    expect(totals.wagered).toBe(1000);
    // Balance = start − wagered + every win (base game and Free Spins).
    const won = stats.base.won + stats.freeSpins.won;
    expect(wallet.balance).toBeCloseTo(1_000_000 - 1000 + won, 2);
  });
});

describe('insufficient balance', () => {
  it('refuses the spin, leaves the balance and state untouched', () => {
    const wallet = new FakeWallet(1.5);
    const session = new SlotSession({ engine: new ScriptedEngine().push(WIN_GRID), wallet });
    expect(codeOf(() => session.spin(2, cryptoRandom))).toBe('INSUFFICIENT_BALANCE');
    expect(wallet.balance).toBe(1.5);
    expect(wallet.deducted).toEqual([]);
    expect(session.state).toBe('IDLE');
    expect(session.snapshot().current).toBeNull();
  });

  it('also refuses when the wallet itself declines', () => {
    const wallet = new FakeWallet(10);
    wallet.deduct = () => false;
    const session = new SlotSession({ engine: new ScriptedEngine().push(WIN_GRID), wallet });
    expect(codeOf(() => session.spin(2, cryptoRandom))).toBe('INSUFFICIENT_BALANCE');
    expect(session.state).toBe('IDLE');
  });
});

describe('bet limits', () => {
  it.each([0, 0.2, 200.4, -1, Number.NaN, Number.POSITIVE_INFINITY])('rejects a bet of %s', (bet) => {
    const wallet = new FakeWallet(10_000);
    const session = new SlotSession({ engine: new ScriptedEngine().push(WIN_GRID), wallet });
    expect(codeOf(() => session.spin(bet, cryptoRandom))).toBe('BET_OUT_OF_RANGE');
    expect(wallet.deducted).toEqual([]);
  });

  it('accepts the configured minimum and maximum', () => {
    const wallet = new FakeWallet(10_000);
    const session = new SlotSession({ engine: new ScriptedEngine().push(DEAD_GRID, DEAD_GRID), wallet });
    for (const bet of [SLOT_CONFIG.bet.min, SLOT_CONFIG.bet.max]) {
      session.spin(bet, cryptoRandom);
      session.beginStopping();
      session.settleReels();
    }
    expect(wallet.deducted).toEqual([0.4, 200]);
  });
});

describe('duplicate spins and invalid transitions', () => {
  it('refuses a second spin while one is running', () => {
    const wallet = new FakeWallet(100);
    const session = new SlotSession({ engine: new ScriptedEngine().push(WIN_GRID, WIN_GRID), wallet });
    session.spin(2, cryptoRandom);
    expect(codeOf(() => session.spin(2, cryptoRandom))).toBe('INVALID_STATE');
    session.beginStopping();
    expect(codeOf(() => session.spin(2, cryptoRandom))).toBe('INVALID_STATE');
    session.settleReels();
    expect(codeOf(() => session.spin(2, cryptoRandom))).toBe('INVALID_STATE'); // win still on show
    expect(wallet.deducted).toEqual([2]);
  });

  it('refuses steps out of order', () => {
    const session = new SlotSession({ engine: new ScriptedEngine(), wallet: new FakeWallet(100) });
    expect(() => session.beginStopping()).toThrow();
    expect(codeOf(() => session.settleReels())).toBe('INVALID_STATE');
    expect(codeOf(() => session.finishPresentation())).toBe('INVALID_STATE');
    expect(codeOf(() => session.startFreeSpins())).toBe('INVALID_STATE');
    expect(codeOf(() => session.closeResult())).toBe('INVALID_STATE');
    expect(session.state).toBe('IDLE');
  });
});

describe('recovering an interrupted spin', () => {
  it('credits the win exactly once after a reload mid-spin', () => {
    const wallet = new FakeWallet(50);
    const first = new SlotSession({ engine: new ScriptedEngine().push(WIN_GRID), wallet });
    first.spin(4, cryptoRandom);
    const saved = first.snapshot(); // the page reloads here, reels still spinning

    const restored = new SlotSession({ engine: new ScriptedEngine(), wallet, data: saved });
    expect(restored.state).toBe('SPINNING');
    const credited = restored.recover();
    expect(credited?.win).toBe(14.1);
    expect(wallet.balance).toBe(60.1);
    expect(restored.state).toBe('IDLE');

    // Recovering again (another reload) credits nothing more.
    const again = new SlotSession({ engine: new ScriptedEngine(), wallet, data: restored.snapshot() });
    expect(again.recover()).toBeNull();
    expect(wallet.balance).toBe(60.1);
  });
});
