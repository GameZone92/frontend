import { describe, expect, it } from 'vitest';
import { SLOT_CONFIG } from '../engine/config';
import { buildReelSet, drawStops, gridFromStops, spinPath, windowAt } from '../engine/reels';
import { cryptoRandom, randomInt, seededRandom, weightedIndex } from '../engine/rng';
import { simulate, theoreticalRtp } from '../engine/rtp';
import { SlotEngine } from '../engine/slotEngine';
import { scripted } from './helpers';

const engine = new SlotEngine(SLOT_CONFIG);

describe('RNG', () => {
  it('crypto source stays in [0, 1)', () => {
    for (let i = 0; i < 2000; i++) {
      const f = cryptoRandom();
      expect(f).toBeGreaterThanOrEqual(0);
      expect(f).toBeLessThan(1);
    }
  });

  it('seeded source is deterministic and seed-dependent', () => {
    const a = seededRandom(1);
    const b = seededRandom(1);
    const c = seededRandom(2);
    const xs = Array.from({ length: 5 }, () => a());
    expect(Array.from({ length: 5 }, () => b())).toEqual(xs);
    expect(Array.from({ length: 5 }, () => c())).not.toEqual(xs);
  });

  it('randomInt and weightedIndex map floats as documented', () => {
    expect(randomInt(scripted([0.999999]), 10)).toBe(9);
    expect(randomInt(scripted([1]), 10)).toBe(9); // a faulty source returning 1 is clamped
    expect(weightedIndex(scripted([0.39]), [40, 30, 20, 10])).toBe(0);
    expect(weightedIndex(scripted([0.4]), [40, 30, 20, 10])).toBe(1);
    expect(weightedIndex(scripted([0.95]), [40, 30, 20, 10])).toBe(3);
  });
});

describe('reel strips', () => {
  it('are laid out identically on every load', () => {
    expect(buildReelSet(SLOT_CONFIG.reelSets.base, 3, SLOT_CONFIG.stripSeed)).toEqual(engine.strips.base);
  });

  it('never show two Scatters in one window', () => {
    for (const strip of [...engine.strips.base, ...engine.strips.free]) {
      for (let stop = 0; stop < strip.length; stop++) {
        expect(windowAt(strip, stop, 3).filter((s) => s === 'SCATTER').length).toBeLessThanOrEqual(1);
      }
    }
  });

  it('carry Scatters only on reels 2, 3 and 4', () => {
    for (const strips of [engine.strips.base, engine.strips.free]) {
      strips.forEach((strip, reel) => {
        const scatters = strip.filter((s) => s === 'SCATTER').length;
        if (SLOT_CONFIG.scatter.reels.includes(reel)) expect(scatters).toBeGreaterThan(0);
        else expect(scatters).toBe(0);
      });
    }
  });

  it('a spin draws one float per reel and reads the window from the stops', () => {
    let calls = 0;
    const counting = () => {
      calls++;
      return 0.5;
    };
    const stops = drawStops(engine.strips.base, counting);
    expect(calls).toBe(5);
    const g = gridFromStops(engine.strips.base, stops, 3);
    g.forEach((column, reel) => expect(column).toEqual(windowAt(engine.strips.base[reel]!, stops[reel]!, 3)));
  });

  it('windows wrap round the end of the strip', () => {
    const strip = engine.strips.base[1]!;
    expect(windowAt(strip, strip.length - 1, 3)).toEqual([strip[strip.length - 1], strip[0], strip[1]]);
  });

  it('the spin path starts with the final window', () => {
    const strip = engine.strips.base[2]!;
    expect(spinPath(strip, 10, 20).slice(0, 3)).toEqual(windowAt(strip, 10, 3));
  });
});

describe('RTP', () => {
  const rtp = theoreticalRtp(engine);

  it(`theoretical RTP is the configured ${(SLOT_CONFIG.targetRtp * 100).toFixed(2)}%`, () => {
    expect(Math.abs(rtp.total - SLOT_CONFIG.targetRtp)).toBeLessThan(0.0001);
    expect(rtp.baseLines + rtp.freeSpins).toBeCloseTo(rtp.total, 12);
  });

  it('Free Spins carry a high-volatility share of the return', () => {
    expect(rtp.freeSpins).toBeGreaterThan(0.3);
    expect(rtp.freeSpinsTriggerChance).toBeGreaterThan(1 / 250);
    expect(rtp.freeSpinsTriggerChance).toBeLessThan(1 / 80);
  });

  it('a simulation of the base game agrees with the exact figure', { timeout: 20_000 }, () => {
    const sim = simulate(engine, 60_000, seededRandom(424242));
    // The base game alone has modest variance: well inside ±3% at this size.
    expect(Math.abs(sim.baseLinesRtp - rtp.baseLines)).toBeLessThan(0.03);
    expect(sim.freeSpinsTriggers).toBeGreaterThan(0);
  });
});
