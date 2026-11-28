/**
 * Prints the exact theoretical RTP breakdown of the current config, then
 * cross-checks it with a seeded simulation. Run with:
 *
 *   npx vite-node src/games/slots-samurai/tools/rtpReport.ts
 */
import { SLOT_CONFIG } from '../engine/config';
import { seededRandom } from '../engine/rng';
import { simulate, theoreticalRtp } from '../engine/rtp';
import { SlotEngine } from '../engine/slotEngine';

const pct = (x: number) => `${(x * 100).toFixed(3)}%`;
const SIM_SPINS = 300_000;

const started = Date.now();
const engine = new SlotEngine(SLOT_CONFIG);
const rtp = theoreticalRtp(engine);

console.log(`\nSlots Samurai: theoretical RTP (exact, ${Date.now() - started} ms)`);
console.log(`  target                 ${pct(SLOT_CONFIG.targetRtp)}`);
console.log(`  total                  ${pct(rtp.total)}`);
console.log(`  base game lines        ${pct(rtp.baseLines)}`);
console.log(`  free spins             ${pct(rtp.freeSpins)}`);
console.log(`  free spins trigger     1 in ${(1 / rtp.freeSpinsTriggerChance).toFixed(1)} spins`);
console.log(`  retrigger per FS       ${pct(rtp.freeSpinsRetriggerChance)}`);
console.log(`  avg free spins/round   ${rtp.expectedFreeSpins.toFixed(2)}`);
console.log(`  free spin return       ${rtp.freeSpinReturn.toFixed(4)}× bet`);
console.log(`  strip lengths          base ${engine.strips.base.map((s) => s.length).join('/')} · free ${engine.strips.free.map((s) => s.length).join('/')}`);

const simStarted = Date.now();
const sim = simulate(engine, SIM_SPINS, seededRandom(20261116));
console.log(`\nSimulation, ${SIM_SPINS.toLocaleString()} spins (${Date.now() - simStarted} ms)`);
console.log(`  rtp                    ${pct(sim.rtp)}`);
console.log(`  base game lines        ${pct(sim.baseLinesRtp)}`);
console.log(`  hit frequency          ${pct(sim.hitFrequency)}`);
console.log(`  free spins rounds      ${sim.freeSpinsTriggers}`);
console.log(`  biggest win            ${sim.biggestWinX.toFixed(2)}× bet\n`);
