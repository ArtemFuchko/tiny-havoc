import { SKILLS, USUAL } from '../ai/skill';
import { engineSound } from '../audio/engine';
import { dull } from '../audio/mixer';
import { sound } from '../audio/sounds';
import { admireCar, followCar, leaveOrbit, shakeCamera } from '../core/camera';
import { clearFx, dust, tyreSmoke, updateFx } from '../core/fx';
import { actionHeld, readDriver, superHeld } from '../core/input';
import { aimSun, scene } from '../core/renderer';
import { league } from '../career/cups';
import { clearScreen, freeze, raceTime, screen, splash, updateScreen } from '../core/screen';
import { state } from '../core/state';
import type { Racer } from '../core/types';
import { lookOf, payPrize } from '../garage/profile';
import { rivalLook } from '../garage/stickers';
import { isMain } from '../maps/circuit';
import { headroom } from '../maps/roofs';
import { GRASS, TRACK_LENGTH, plan } from '../maps/track';
import { platform } from '../platform';
import { drawGlass, wipeGlass } from '../ui/glass';
import { setupHud, updateCountdown, updateHud } from '../ui/hud';
import { clearTags, updateTags } from '../ui/tags';
import { animateModel, createModel, type CarModel } from '../vehicles/model';
import { SPECS } from '../vehicles/specs';
import { useAction, useSuper } from '../weapons/abilities';
import { countGains } from './gains';
import { hideResults, showResults, updateResults } from './results';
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
  if (car.isPlayer) {
    state.deeds.jumps++;
    shakeCamera(car.bump * 1.6);
    if (car.bump > 0.45) splash(plan.dirt, 2, car.bump);
  }
  car.jolt = Math.max(car.jolt, car.bump * 0.45);
  car.bump = 0;
}

const FALLEN = 3; // metres under the road
let soaked = false; // once per fall

/** Cold water freezes the glass, ink runs down it. */
function fallIn(car: Racer): void {
  const metres = car.progress % TRACK_LENGTH;
  if (!plan.jumps.some(({ at, gap, wet }) => wet && metres > at - 5 && metres < at + gap + 5)) return;
  if (plan.dirt === 'snow') freeze();
  else if (!soaked) splash(plan.dirt, 5, 1.1);
  if (!soaked) sound('splash');
  soaked = true;
}

/** What the player's car throws onto the glass. */
function dirtyGlass(car: Racer, dt: number): void {
  if (car.air) {
    if (car.y < car.road - FALLEN) fallIn(car);
  } else if (!car.route && Math.abs(car.offset) > GRASS && car.speed > 22 && Math.random() < dt) splash(plan.dirt, 1, 0.55);
  if (!car.air) soaked = false;
  updateScreen(car, dt);
  drawGlass();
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
  state.rivals = SKILLS[league()] ?? USUAL;
  setGrid(SPECS[selected] ?? null);
  const { player } = state;
  if (!player) return;
  for (const racer of state.racers) {
    const model = createModel(racer.spec, racer.isPlayer ? lookOf(racer.spec.name) : rivalLook(racer.spec.name), racer.isPlayer);
    scene.add(model.root);
    models.set(racer, model);
    animateModel(racer, model, 0);
  }
  state.running = true;
  state.countdown = 3.2;
  document.body.classList.remove('finished');
  document.body.classList.add('racing');
  leaveOrbit();
  aimSun(player.x, player.z, player.road);
  followCar(player, 0, Infinity, true);
  setupHud(player);
  updateHud(player);
  platform.gameplayStart();
}

/** The player's part is over: no buttons, no effects on the glass. */
function endDriving(): void {
  document.body.classList.remove('racing', 'finished');
  engineSound(null);
  state.damageFlash = 0;
  clearScreen();
  dull(0);
  wipeGlass();
  clearTags();
  platform.gameplayStop();
}

export function stopRace(): void {
  state.running = false;
  endDriving();
}

function countDown(real: number): void {
  const before = Math.ceil(state.countdown);
  state.countdown -= real;
  if (state.countdown <= 0) sound('go');
  else if (Math.ceil(state.countdown) !== before) sound('beep');
  updateCountdown(state.countdown);
}

let laps = 0;
let lane = 0;
/** A bell for every new lap, and shortcuts are counted where they end. */
function passLine(player: Racer): void {
  if (lane && !player.route && player.stun <= 0) state.deeds.shortcuts++;
  lane = player.route;
  const now = Math.floor(player.progress / TRACK_LENGTH);
  if (now > laps && now > 0 && !player.finished) sound('lap');
  laps = now;
}

function finishRace(player: Racer): void {
  endDriving();
  document.body.classList.add('finished');
  const place = state.finishOrder.indexOf(player) + 1;
  sound(place === 1 ? 'win' : 'finish');
  const prize = payPrize(place, state.hits);
  countGains({ car: player.spec.name, map: plan.name, own: !isMain(plan), place, hits: state.hits, ...state.deeds });
  showResults(place, prize);
}

/** The race goes on without the player: the others arrive one by one and the table fills up. */
function watchOthers(player: Racer, dt: number): void {
  stepRace(dt, readDriver);
  animate(dt);
  admireCar(player, state.elapsed - player.time, dt, headroom(player, TRACK_LENGTH));
  aimSun(player.x, player.z, player.road);
  updateResults();
}

export function updateRace(dt: number, real: number): void {
  const { player } = state;
  if (!state.running || !player) return;
  if (state.countdown > 0) {
    countDown(real);
    engineSound(player, real);
    animate(dt);
    updateTags(player);
    return;
  }
  if (player.finished) {
    watchOthers(player, dt);
    return;
  }
  if (actionHeld()) useAction(player);
  if (superHeld()) useSuper(player);
  const time = raceTime(dt, real);
  stepRace(time, readDriver);
  animate(time);
  followCar(player, time, headroom(player, TRACK_LENGTH), false, screen.slow);
  dull(screen.slow);
  dirtyGlass(player, dt);
  aimSun(player.x, player.z, player.road);
  engineSound(player, time);
  passLine(player);
  updateHud(player);
  updateTags(player);
  if (player.finished) finishRace(player);
}
