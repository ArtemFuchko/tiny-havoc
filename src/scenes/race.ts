import { updateRival } from '../ai/rivals';
import { followCar } from '../core/camera';
import { clearFx, updateFx } from '../core/fx';
import { fireHeld, readDriver } from '../core/input';
import { aimSun, scene } from '../core/renderer';
import { LAPS, state } from '../core/state';
import type { Racer } from '../core/types';
import { TRACK_LENGTH, headingAt, indexAt, pointAt } from '../maps/track';
import { platform } from '../platform';
import { updateBoost } from '../powerups/boost';
import { el } from '../ui/dom';
import { standings, updateCountdown, updateHud } from '../ui/hud';
import { animateModel, createModel } from '../vehicles/model';
import { collide, drive } from '../vehicles/physics';
import { SPECS, type CarSpec } from '../vehicles/specs';
import { resetPickups, updatePickups } from '../weapons/pickups';
import { clearShots, shoot, updateShots } from '../weapons/projectiles';
import { hideResults, showResults } from './results';

const GRID_LANES = [-5.1, -1.7, 1.7, 5.1] as const;
const GRID_SIZE = 8;

function createRacer(spec: CarSpec, slot: number): Racer {
  const lane = GRID_LANES[slot % 4] ?? 0;
  const progress = -4.5 - Math.floor(slot / 4) * 7;
  const p = pointAt(progress);
  const model = createModel(spec);
  scene.add(model.root);
  return {
    spec, model, mesh: model.root, isPlayer: slot === 0,
    x: p.x - p.tz * lane, z: p.z + p.tx * lane, heading: headingAt(progress),
    vx: 0, vz: 0, speed: 0, steer: 0, boosting: false,
    sample: indexAt(progress), offset: lane, progress,
    lane: lane * 0.8, pace: 0.96 + ((slot * 3) % 7) * 0.014, cooldown: 0, finished: false,
  };
}

export function startRace(selected: number): void {
  state.racers.forEach((r) => {
    scene.remove(r.mesh);
    r.model.dispose();
  });
  clearShots();
  clearFx();
  resetPickups();
  hideResults();
  const order = [SPECS[selected] as CarSpec, ...SPECS.filter((_, i) => i !== selected)];
  state.racers = order.slice(0, GRID_SIZE).map(createRacer);
  state.player = state.racers[0] as Racer;
  Object.assign(state, { running: true, countdown: 3.2, elapsed: 0, finishOrder: [], weapon: 'BLASTER', ammo: 0, boost: 100, damageFlash: 0 });
  el('#mobile').classList.remove('hidden');
  state.racers.forEach((r) => animateModel(r, 0));
  followCar(state.player, 0, true);
  updateHud(state.player);
  platform.gameplayStart();
}

export function stopRace(): void {
  state.running = false;
  el('#mobile').classList.add('hidden');
  platform.gameplayStop();
}

function firePlayerWeapon(player: Racer): void {
  if (!fireHeld() || player.cooldown > 0) return;
  shoot(player, state.weapon);
  player.cooldown = state.weapon === 'BLASTER' ? 0.32 : 0.72;
  if (state.weapon !== 'BLASTER' && --state.ammo <= 0) state.weapon = 'BLASTER';
}

function checkFinish(): void {
  for (const r of state.racers) {
    if (r.finished || r.progress < LAPS * TRACK_LENGTH) continue;
    r.finished = true;
    state.finishOrder.push(r);
    if (r.isPlayer) {
      stopRace();
      showResults(standings().indexOf(r) + 1, state.racers.length);
    }
  }
}

export function updateRace(dt: number, real: number): void {
  const { player } = state;
  if (!state.running || !player) return;
  if (state.countdown > 0) {
    state.countdown -= real;
    updateCountdown(state.countdown);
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
  state.racers.forEach((r) => animateModel(r, dt));
  followCar(player, dt);
  aimSun(player.x, player.z);
  updateHud(player);
  checkFinish();
}
