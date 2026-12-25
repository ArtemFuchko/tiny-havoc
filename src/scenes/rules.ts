import { steerRival } from '../ai/rivals';
import { useButtons } from '../ai/tactics';
import { clamp } from '../core/math';
import { standings, state } from '../core/state';
import type { DriveInput, Racer } from '../core/types';
import { LAPS, TRACK_LENGTH, headingAt, indexAt, plan, pointAt } from '../maps/track';
import { collide, drive } from '../vehicles/physics';
import { SPECS, type CarSpec } from '../vehicles/specs';
import { ramContact, updateAbilities } from '../weapons/abilities';
import { clearHazards, updateHazards } from '../weapons/hazards';
import { resetPickups, updatePickups } from '../weapons/pickups';
import { clearShots, updateShots } from '../weapons/projectiles';
import { clearStrikes, updateStrikes } from '../weapons/strike';

// The race itself, without camera, sound or screen. The balance test runs exactly this code.
const GRID_LANES = [-2.6, 2.6, -7.8, 7.8] as const;
const BOT_SKILL = 0.955; // rivals drive slightly below what the car can do
const BOT_SPREAD = 0.012;
const LAP_OF_HONOUR = 3; // the player's car stays in the middle of the road, there the camera has room to go around it

function createRacer(spec: CarSpec, slot: number, isPlayer: boolean): Racer {
  const lane = GRID_LANES[slot % 4] ?? 0;
  const progress = -5 - Math.floor(slot / 4) * 9;
  const p = pointAt(progress);
  const skill = isPlayer ? 1 : BOT_SKILL + (Math.random() * 2 - 1) * BOT_SPREAD;
  return {
    spec, isPlayer,
    x: p.x - p.tz * lane, y: p.y, z: p.z + p.tx * lane, heading: headingAt(progress),
    vx: 0, vy: 0, vz: 0, speed: 0, top: (spec.speed / 5) * skill, steer: 0, throttle: 0,
    sample: indexAt(progress), offset: lane, progress, finished: false, time: 0,
    route: 0, road: p.y, slope: p.slope, air: false, bump: 0, detour: 0,
    lane: lane * 1.15 + (slot > 3 ? 1.8 : -0.6), line: lane,
    armor: spec.armor, charges: 1, superMeter: 0, corner: 0, cooldown: 0,
    turbo: 0, ram: 0, pulled: 0, stun: 0, jolt: 0, immune: 0, shield: 0, confused: 0,
  };
}

const WEAK = 0.82; // every second car of the test drive is this much slower
const TEST = 1 / 40;
/**
 * Eight cars drive one lap of the current track without weapons, to find out whether it can be driven.
 * `falls` counts for every jump who fell into the hole, `stuck` tells that somebody did not come round.
 */
export function testDrive(): { falls: number[]; stuck: boolean } {
  const cars = SPECS.map((spec, slot) => createRacer(spec, slot, false));
  cars.forEach((car, i) => (car.top *= i % 2 ? WEAK : 1));
  const falls = plan.jumps.map(() => 0);
  const down = new Set<Racer>();
  state.racers = cars;
  const limit = (TRACK_LENGTH / 20 + 15) / TEST;
  for (let k = 0; k < limit && cars.some((c) => c.progress < TRACK_LENGTH); k++) for (const car of cars) {
    drive(car, steerRival(car, TEST), TEST);
    const fallen = car.air && car.y < car.road - 3.5;
    if (fallen && !down.has(car)) {
      const hole = plan.jumps.findIndex(({ at, gap }) => Math.abs((car.progress % TRACK_LENGTH) - at - gap / 2) < gap / 2 + 12);
      if (hole >= 0) falls[hole] = (falls[hole] ?? 0) + 1;
      down.add(car);
    } else if (!car.air) down.delete(car);
  }
  const stuck = cars.some((c) => c.progress < TRACK_LENGTH);
  state.racers = [];
  return { falls, stuck };
}

/** All eight cars always race: the player takes one, rivals take the other seven, the grid is random. */
export function setGrid(playerCar: CarSpec | null): void {
  clearShots();
  clearHazards();
  clearStrikes();
  resetPickups();
  const order = SPECS.map((spec) => ({ spec, key: Math.random() })).sort((a, b) => a.key - b.key);
  state.racers = order.map(({ spec }, slot) => createRacer(spec, slot, spec === playerCar));
  state.player = state.racers.find((r) => r.isPlayer) ?? null;
  Object.assign(state, { elapsed: 0, finishOrder: [], damageFlash: 0, hits: 0 });
}

/** Behind the finish an autopilot drives every car on, so the late ones have somebody to race. */
function finish(car: Racer): void {
  car.finished = true;
  car.time = state.elapsed;
  car.detour = 0;
  car.confused = 0;
  if (car.isPlayer) car.lane = clamp(car.lane, -LAP_OF_HONOUR, LAP_OF_HONOUR);
  state.finishOrder.push(car);
}

/** Moves the whole race forward. `readPlayer` is asked for the human's steering. */
export function stepRace(dt: number, readPlayer: () => DriveInput): void {
  state.elapsed += dt;
  state.damageFlash = Math.max(0, state.damageFlash - dt);
  standings().forEach((car, place) => updateAbilities(car, place, dt));
  for (const car of state.racers) {
    drive(car, car.isPlayer && !car.finished ? readPlayer() : steerRival(car, dt), dt);
    if (!car.isPlayer && !car.finished) useButtons(car, dt);
  }
  collide(state.racers, dt, ramContact);
  updateShots(dt);
  updateStrikes(dt);
  updateHazards(dt);
  updatePickups(dt);
  for (const car of state.racers) if (!car.finished && car.progress >= LAPS * TRACK_LENGTH) finish(car);
}
