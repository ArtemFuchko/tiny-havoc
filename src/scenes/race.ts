import { updateRival } from '../ai/rivals';
import { followCar, leaveOrbit } from '../core/camera';
import { clearFx, dust, updateFx } from '../core/fx';
import { fireHeld, readDriver } from '../core/input';
import { aimSun, scene } from '../core/renderer';
import { LAPS, state } from '../core/state';
import type { Racer } from '../core/types';
import { GRASS, TRACK_LENGTH, headingAt, indexAt, pointAt } from '../maps/track';
import { lookOf, payPrize } from '../garage/profile';
import { platform } from '../platform';
import { updateBoost } from '../powerups/boost';
import { standings, updateCountdown, updateHud } from '../ui/hud';
import { animateModel, createModel } from '../vehicles/model';
import { collide, drive } from '../vehicles/physics';
import { SPECS, type CarSpec } from '../vehicles/specs';
import { resetPickups, updatePickups } from '../weapons/pickups';
import { clearShots, shoot, updateShots } from '../weapons/projectiles';
import { hideResults, showResults } from './results';

const GRID_LANES = [-2.6, 2.6, -7.8, 7.8] as const;
const GRID_SIZE = 8;

function createRacer(spec: CarSpec, slot: number): Racer {
  const lane = GRID_LANES[slot % 4] ?? 0;
  const progress = -5 - Math.floor(slot / 4) * 9;
  const p = pointAt(progress);
  const model = createModel(spec, slot === 0 ? lookOf(spec.name) : {});
  scene.add(model.root);
  return {
    spec, model, mesh: model.root, isPlayer: slot === 0,
    x: p.x - p.tz * lane, z: p.z + p.tx * lane, heading: headingAt(progress),
    vx: 0, vz: 0, speed: 0, steer: 0, boosting: false,
    sample: indexAt(progress), offset: lane, progress,
    lane: lane * 1.15 + (slot > 3 ? 1.8 : -0.6), line: lane, pace: 0.96 + ((slot * 3) % 7) * 0.014, cooldown: 0, finished: false, throttle: 0,
  };
}

export function clearRace(): void {
  state.racers.forEach((r) => {
    scene.remove(r.mesh);
    r.model.dispose();
  });
  state.racers = [];
  state.player = null;
  clearShots();
  clearFx();
  resetPickups();
  hideResults();
}

export function startRace(selected: number): void {
  clearRace();
  const order = [SPECS[selected] as CarSpec, ...SPECS.filter((_, i) => i !== selected)];
  state.racers = order.slice(0, GRID_SIZE).map(createRacer);
  state.player = state.racers[0] as Racer;
  Object.assign(state, { running: true, countdown: 3.2, elapsed: 0, finishOrder: [], weapon: 'BLASTER', ammo: 0, boost: 100, damageFlash: 0, hits: 0 });
  document.body.classList.add('racing');
  leaveOrbit();
  aimSun(state.player.x, state.player.z);
  state.racers.forEach((r) => animateModel(r, 0));
  followCar(state.player, 0, true);
  updateHud(state.player);
  platform.gameplayStart();
}

export function stopRace(): void {
  state.running = false;
  document.body.classList.remove('racing');
  platform.gameplayStop();
}

function firePlayerWeapon(player: Racer): void {
  if (!fireHeld() || player.cooldown > 0) return;
  shoot(player, state.weapon);
  player.cooldown = state.weapon === 'BLASTER' ? 0.32 : 0.72;
  if (state.weapon !== 'BLASTER' && --state.ammo <= 0) state.weapon = 'BLASTER';
}

function finish(place: number): void {
  setTimeout(showResults, 900, place, state.racers.length, payPrize(place, state.hits));
}

function checkFinish(): void {
  for (const r of state.racers) {
    if (r.finished || r.progress < LAPS * TRACK_LENGTH) continue;
    r.finished = true;
    state.finishOrder.push(r);
    if (r.isPlayer) {
      stopRace();
      finish(standings().indexOf(r) + 1);
    }
  }
}

export function updateRace(dt: number, real: number): void {
  const { player } = state;
  if (!state.running || !player) return;
  if (state.countdown > 0) {
    state.countdown -= real;
    updateCountdown(state.countdown);
    for (const r of state.racers) r.throttle = 0;
    return;
  }
  state.elapsed += dt;
  state.damageFlash = Math.max(0, state.damageFlash - dt);
  const input = readDriver();
  drive(player, { ...input, boost: updateBoost(input.boost, dt) }, dt);
  player.cooldown = Math.max(0, player.cooldown - dt);
  firePlayerWeapon(player);
  for (const r of state.racers) if (!r.isPlayer) updateRival(r, player, dt);
  collide(state.racers, dt);
  updateShots(dt);
  updatePickups(player, dt);
  updateFx(dt);
  for (const r of state.racers) {
    animateModel(r, dt);
    if (Math.abs(r.offset) > GRASS && Math.abs(r.speed) > 12 && Math.random() < dt * 40) dust(r.x, r.z);
  }
  followCar(player, dt);
  aimSun(player.x, player.z);
  updateHud(player);
  checkFinish();
}
