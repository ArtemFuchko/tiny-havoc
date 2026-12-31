import { engineSound } from '../audio/engine';
import { dull } from '../audio/mixer';
import { sound } from '../audio/sounds';
import { admireCar, followCar, leaveOrbit } from '../core/camera';
import { clearFx, updateFx } from '../core/fx';
import { actionHeld, readDriver, superHeld } from '../core/input';
import { aimSun, scene } from '../core/renderer';
import { clearScreen, raceTime, screen } from '../core/screen';
import { dryGlass } from '../core/wet';
import { standings, state } from '../core/state';
import type { Racer } from '../core/types';
import { lookOf, payPrize } from '../garage/profile';
import { rivalLook } from '../garage/stickers';
import { starsTimes } from '../career/daily';
import { isBeginner } from '../career/gifts';
import { giveMedals } from '../career/medals';
import { stepAfter } from '../career/onward';
import { sharpen } from '../maps/kit';
import { headroom } from '../maps/roofs';
import { above } from '../maps/stunts';
import { TRACK_LENGTH, plan } from '../maps/track';
import { duelNow } from '../modes/duel';
import { clearGhost, keepDrive, startGhost, updateGhost } from '../modes/ghost';
import { platform } from '../platform';
import { el } from '../ui/dom';
import { wipeGlass } from '../ui/glass';
import { setupHud, updateCountdown, updateHud } from '../ui/hud';
import { clearTags, updateTags } from '../ui/tags';
import { clearTips, updateTips } from '../ui/tips';
import { repair } from '../vehicles/crash';
import { animateModel, createModel, type CarModel } from '../vehicles/model';
import { clearSecret, startSecret, updateSecret } from '../secret/scene';
import { SPECS } from '../vehicles/specs';
import { useAction, useSuper } from '../weapons/abilities';
import { cheer, clearCheers } from './cheers';
import { countGains } from './gains';
import { offerDuel } from './duelCard';
import { endLessons, isLesson, rivalsNow, startLessons, updateLessons } from './lessons';
import { hideResults, showResults, updateResults } from './results';
import { createRacer, setGrid, stepRace } from './rules';
import { wearBucket } from './buckets';
import { carryGuest } from './guests';
import { dirtyGlass, smokeTyres, springBack, touchDown } from './traces';

const models = new Map<Racer, CarModel>();

/** Shadows are drawn around the player. */
function followSun(player: Racer): void {
  const { x, y, z } = above({ ...player, y: player.road });
  aimSun(x, z, y);
}

/** Everything that moves on the screen but does not change the race. */
function animate(dt: number): void {
  updateFx(dt);
  models.forEach((model, racer) => {
    animateModel(racer, model, dt);
    springBack(racer);
    wearBucket(racer, model, dt);
    carryGuest(racer, model, dt);
    smokeTyres(racer, model, dt);
    if (racer.bump > 0) touchDown(racer);
  });
  if (state.player) updateSecret(state.player, models.get(state.player), dt);
}

export function clearRace(): void {
  for (const model of models.values()) {
    repair(model);
    scene.remove(model.root);
    model.dispose();
  }
  models.clear();
  clearGhost();
  clearSecret();
  clearCheers();
  state.racers = [];
  state.player = null;
  clearFx();
  clearTags();
  hideResults();
}

export function startRace(selected: number): void {
  clearRace();
  state.rivals = rivalsNow();
  setGrid(SPECS[selected] ?? null);
  sharpen(['shot_ball']);
  const { player } = state;
  if (!player) return;
  for (const racer of state.racers) {
    const model = createModel(racer.spec, racer.isPlayer ? lookOf(racer.spec.name) : rivalLook(racer.spec.name), racer.isPlayer);
    scene.add(model.root);
    models.set(racer, model);
    animateModel(racer, model, 0);
  }
  startLessons(player);
  startGhost(player);
  startSecret(player, models.get(player), () => createRacer(player.spec, 0, false));
  state.running = true;
  state.countdown = 3.2;
  document.body.classList.remove('finished');
  document.body.classList.add('racing');
  document.body.dataset.mode = state.mode;
  leaveOrbit();
  followSun(player);
  followCar(player, 0, Infinity, true);
  setupHud(player);
  updateHud(player);
  platform.gameplayStart();
}

/** The player's part is over: no buttons, no effects on the glass. */
function endDriving(): void {
  document.body.classList.remove('racing', 'finished');
  updateCountdown(0); // it may still run when the player leaves
  endLessons();
  clearTips();
  engineSound(null);
  state.damageFlash = 0;
  clearScreen();
  dryGlass();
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
  const { name } = player.spec;
  const { mode, deeds } = state;
  const duel = duelNow();
  const place = duel ? (player.time <= duel.drive.time ? 1 : 2) : standings().indexOf(player) + 1;
  sound(place === 1 ? 'win' : 'finish');
  if (duel && isBeginner()) { // whoever came for a friend begins afterwards, with the race that teaches
    el('#gains').replaceChildren();
    showResults(place, 0, false, stepAfter(plan, name));
    return offerDuel();
  }
  // Nobody else drives in the ghost mode, so it counts neither as a win nor as a place in front.
  const alone = mode === 'ghost';
  const record = keepDrive(player);
  const medals = giveMedals(name, plan, mode, { place, hits: player.hits, crates: deeds.crates, time: player.time });
  const prize = payPrize(alone ? (record ? 3 : 5) : place, player.hits, starsTimes(name, plan, mode));
  countGains({ car: name, map: plan.name, mode, place: alone ? 8 : place, hits: player.hits, ...deeds }, medals);
  showResults(place, prize, record, stepAfter(plan, name));
  offerDuel();
}

const FAREWELL = 2.6; // seconds the player looks at what is left of the own car
/** The race goes on without the player: the others arrive one by one and the table fills up. */
function watchOthers(player: Racer, dt: number): void {
  stepRace(dt, readDriver);
  animate(dt);
  updateGhost(player);
  const gone = player.out && state.elapsed - player.time > FAREWELL;
  const star = gone ? (standings()[0] as Racer) : player;
  admireCar(star, state.elapsed - player.time, dt, headroom(star, TRACK_LENGTH));
  followSun(star);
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
    updateLessons(player, 0);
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
  updateGhost(player);
  followCar(player, time, headroom(player, TRACK_LENGTH), false, screen.slow);
  dull(screen.slow);
  dirtyGlass(player, dt);
  followSun(player);
  engineSound(player, time);
  passLine(player);
  cheer(player, time);
  if (isLesson()) state.news = '';
  else updateTips(player, real);
  updateLessons(player, time);
  updateHud(player);
  updateTags(player);
  if (player.finished) finishRace(player);
}
