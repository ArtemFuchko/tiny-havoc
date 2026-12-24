import { engineSound, sound } from '../audio/sounds';
import { setRush } from '../core/blur';
import { followCar, leaveOrbit, shakeCamera } from '../core/camera';
import { clearFx, dust, tyreSmoke, updateFx } from '../core/fx';
import { actionHeld, readDriver, superHeld } from '../core/input';
import { aimSun, scene } from '../core/renderer';
import { state } from '../core/state';
import { isBoosting, type Racer } from '../core/types';
import { lookOf, payPrize } from '../garage/profile';
import { GRASS } from '../maps/track';
import { platform } from '../platform';
import { setupHud, updateCountdown, updateHud } from '../ui/hud';
import { clearTags, updateTags } from '../ui/tags';
import { animateModel, createModel, type CarModel } from '../vehicles/model';
import { SPECS } from '../vehicles/specs';
import { useAction, useSuper } from '../weapons/abilities';
import { hideResults, showResults } from './results';
import { setGrid, stepRace } from './rules';

const models = new Map<Racer, CarModel>();

const BURNOUT = 1.6; // seconds before and after the start

/** The Drifter burns its tyres on the start line and in every hard corner. */
function smokeTyres(car: Racer, { smoking, root }: CarModel, dt: number): void {
  const starting = state.countdown > 0 ? state.countdown < BURNOUT : state.elapsed < BURNOUT;
  const sliding = Math.abs(car.steer) > 0.45 && car.speed > 24 && car.stun <= 0;
  if ((!starting && !sliding) || car.air) return;
  const [cos, sin] = [Math.cos(root.rotation.y), Math.sin(root.rotation.y)];
  for (const { at: [x, , z] } of smoking) {
    if (Math.random() < dt * (starting ? 34 : 22)) tyreSmoke(car.x + x * cos + z * sin, car.y, car.z - x * sin + z * cos);
  }
}

/** Dust and a thud after a jump. */
function touchDown(car: Racer): void {
  for (let i = 0; i < 6 + car.bump * 10; i++) dust(car.x, car.y, car.z);
  sound('land', car);
  if (car.isPlayer) shakeCamera(car.bump * 1.6);
  car.jolt = Math.max(car.jolt, car.bump * 0.45);
  car.bump = 0;
}

/** Everything that moves on the screen but does not change the race. */
function animate(dt: number): void {
  updateFx(dt);
  models.forEach((model, racer) => {
    animateModel(racer, model, dt);
    smokeTyres(racer, model, dt);
    if (!racer.air && !racer.route && Math.abs(racer.offset) > GRASS && Math.abs(racer.speed) > 12 && Math.random() < dt * 40) dust(racer.x, racer.y, racer.z);
    if (racer.bump > 0) touchDown(racer);
  });
}

export function clearRace(): void {
  for (const model of models.values()) {
    scene.remove(model.root);
    model.dispose();
  }
  models.clear();
  state.racers = [];
  state.player = null;
  clearFx();
  clearTags();
  hideResults();
}

export function startRace(selected: number): void {
  clearRace();
  setGrid(SPECS[selected] ?? null);
  const { player } = state;
  if (!player) return;
  for (const racer of state.racers) {
    const model = createModel(racer.spec, racer.isPlayer ? lookOf(racer.spec.name) : {}, racer.isPlayer);
    scene.add(model.root);
    models.set(racer, model);
    animateModel(racer, model, 0);
  }
  state.running = true;
  state.countdown = 3.2;
  document.body.classList.add('racing');
  leaveOrbit();
  aimSun(player.x, player.z, player.road);
  followCar(player, 0, true);
  setupHud(player);
  updateHud(player);
  platform.gameplayStart();
}

export function stopRace(): void {
  state.running = false;
  document.body.classList.remove('racing');
  engineSound(null);
  setRush(false);
  state.damageFlash = 0;
  clearTags();
  platform.gameplayStop();
}

function countDown(real: number): void {
  const before = Math.ceil(state.countdown);
  state.countdown -= real;
  if (state.countdown <= 0) sound('go');
  else if (Math.ceil(state.countdown) !== before) sound('beep');
  updateCountdown(state.countdown);
}

function finishRace(player: Racer): void {
  stopRace();
  updateHud(player);
  const place = state.finishOrder.findIndex((r) => r.isPlayer) + 1;
  setTimeout(showResults, 900, place, state.racers.length, payPrize(place, state.hits));
}

export function updateRace(dt: number, real: number): void {
  const { player } = state;
  if (!state.running || !player) return;
  if (state.countdown > 0) {
    countDown(real);
    animate(dt);
    updateTags(player);
    return;
  }
  if (actionHeld()) useAction(player);
  if (superHeld()) useSuper(player);
  stepRace(dt, readDriver);
  animate(dt);
  followCar(player, dt);
  setRush(isBoosting(player));
  aimSun(player.x, player.z, player.road);
  engineSound(player.speed);
  updateHud(player);
  updateTags(player);
  if (player.finished) finishRace(player);
}
