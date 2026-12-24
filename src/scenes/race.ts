import { engineSound, sound } from '../audio/sounds';
import { followCar, leaveOrbit } from '../core/camera';
import { clearFx, dust, updateFx } from '../core/fx';
import { actionHeld, readDriver, superHeld } from '../core/input';
import { aimSun, scene } from '../core/renderer';
import { state } from '../core/state';
import type { Racer } from '../core/types';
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
    const model = createModel(racer.spec, racer.isPlayer ? lookOf(racer.spec.name) : {});
    scene.add(model.root);
    models.set(racer, model);
    animateModel(racer, model, 0);
  }
  state.running = true;
  state.countdown = 3.2;
  document.body.classList.add('racing');
  leaveOrbit();
  aimSun(player.x, player.z);
  followCar(player, 0, true);
  setupHud(player);
  updateHud(player);
  platform.gameplayStart();
}

export function stopRace(): void {
  state.running = false;
  document.body.classList.remove('racing');
  engineSound(null);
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
    updateTags(player);
    return;
  }
  if (actionHeld()) useAction(player);
  if (superHeld()) useSuper(player);
  stepRace(dt, readDriver);
  updateFx(dt);
  models.forEach((model, racer) => {
    animateModel(racer, model, dt);
    if (Math.abs(racer.offset) > GRASS && Math.abs(racer.speed) > 12 && Math.random() < dt * 40) dust(racer.x, racer.z);
  });
  followCar(player, dt);
  aimSun(player.x, player.z);
  engineSound(player.speed);
  updateHud(player);
  updateTags(player);
  if (player.finished) finishRace(player);
}
