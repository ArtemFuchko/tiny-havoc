import { chooseHunters, comeAfter, keepCompany } from '../ai/chase';
import { steerRival } from '../ai/rivals';
import { useButtons } from '../ai/tactics';
import { standings, state } from '../core/state';
import { pace } from '../core/pace';
import type { DriveInput, Racer } from '../core/types';
import { resetAvalanche, updateAvalanche } from '../modes/avalanche';
import { resetJungle, updateJungle } from '../modes/jungle';
import { updatePresses } from '../modes/presses';
import { updateSkittles } from '../modes/skittles';
import { judge, startJudging } from '../modes/referee';
import { setPins } from '../maps/pins';
import { headingAt, indexAt, pointAt, routeInfo } from '../maps/track';
import { runAhead } from '../secret/runner';
import { collide, drive } from '../vehicles/physics';
import { updateDraft, wakeOf } from '../vehicles/slipstream';
import { SPECS, speedOf, type CarSpec } from '../vehicles/specs';
import { ramContact, updateAbilities } from '../weapons/abilities';
import { clearHazards, updateHazards } from '../weapons/hazards';
import { resetPickups, updatePickups } from '../weapons/pickups';
import { clearShots, updateShots } from '../weapons/projectiles';
import { clearStrikes, updateStrikes } from '../weapons/strike';

// The race itself, without camera, sound or screen. The balance test runs exactly this code.
const GRID_LANES = [-2.6, 2.6, -7.8, 7.8] as const;
const BOT_SPREAD = 0.012;
const NARROW = 15.9; // on a road wider than this to each side the cars spread out more

export function createRacer(spec: CarSpec, slot: number, isPlayer: boolean): Racer {
  const lane = GRID_LANES[slot % 4] ?? 0;
  const progress = -5 - Math.floor(slot / 4) * 9;
  const p = pointAt(progress);
  const skill = isPlayer ? 1 : state.rivals.speed + (Math.random() * 2 - 1) * BOT_SPREAD;
  return {
    spec, isPlayer,
    x: p.x - p.tz * lane, y: p.y, z: p.z + p.tx * lane, heading: headingAt(progress),
    vx: 0, vy: 0, vz: 0, speed: 0, draft: 0, wake: 0, top: (speedOf(spec) / 5) * skill * pace.now, steer: 0, throttle: 0,
    sample: indexAt(progress), offset: lane, progress, finished: false, time: 0, hits: 0, out: false,
    route: 0, road: p.y, slope: p.slope, air: false, bump: 0, detour: 0, hunter: false, eager: 0,
    lane: (lane * 1.15 + (slot > 3 ? 1.8 : -0.6)) * Math.max(1, routeInfo(0).half / NARROW), line: lane,
    armor: spec.armor, charges: 0, superMeter: 0, load: 0, corner: 0, cooldown: 0,
    turbo: 0, ram: 0, pulled: 0, stun: 0, broken: false, jolt: 0, immune: 0, shield: 0, confused: 0, flat: 0, bucket: 0, monkey: 0, nut: 0,
  };
}

/** All eight cars always race: the player takes one, rivals take the other seven, the grid is random. */
export function setGrid(playerCar: CarSpec | null): void {
  clearShots();
  clearHazards();
  clearStrikes();
  resetPickups();
  const order = SPECS.map((spec) => ({ spec, key: Math.random() })).sort((a, b) => a.key - b.key);
  if (state.mode === 'ghost') order.splice(0, order.length, ...order.filter(({ spec }) => spec === playerCar));
  state.racers = order.map(({ spec }, slot) => createRacer(spec, slot, spec === playerCar));
  state.player = state.racers.find((r) => r.isPlayer) ?? null;
  chooseHunters();
  resetAvalanche();
  setPins();
  resetJungle();
  Object.assign(state, { elapsed: 0, finishOrder: [], damageFlash: 0, deeds: { spins: 0, supers: 0, crates: 0, jumps: 0, shortcuts: 0 } });
  startJudging();
}

/** Moves the whole race forward. `readPlayer` is asked for the human's steering. */
export function stepRace(dt: number, readPlayer: () => DriveInput): void {
  state.elapsed += dt;
  state.damageFlash = Math.max(0, state.damageFlash - dt);
  standings().forEach((car, place) => updateAbilities(car, place, dt));
  keepCompany();
  comeAfter();
  const first = state.mode === 'race' || state.mode === 'knockout' ? standings().find((car) => !car.finished && !car.out) : undefined;
  for (const car of state.racers) {
    if (car.out) continue;
    car.wake = wakeOf(car, first);
    updateDraft(car, car.isPlayer && state.runner ? [...state.racers, state.runner] : state.racers, dt);
    drive(car, car.isPlayer && !car.finished ? readPlayer() : steerRival(car, dt), dt);
    if (!car.isPlayer && !car.finished) useButtons(car, dt);
  }
  if (state.runner) runAhead(state.runner, dt);
  collide(state.racers.filter((car) => !car.out), dt, ramContact);
  updateShots(dt);
  updateStrikes(dt);
  updateHazards(dt);
  if (state.mode !== 'ghost') updatePickups(dt);
  updateAvalanche(dt);
  updatePresses();
  updateSkittles(dt);
  updateJungle(dt);
  judge(dt);
}
