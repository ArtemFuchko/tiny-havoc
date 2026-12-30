import { Vector3 } from 'three';
import { sound } from '../audio/sounds';
import { sparkle, trail, tyreSmoke } from '../core/fx';
import { clamp } from '../core/math';
import { scene } from '../core/renderer';
import { state } from '../core/state';
import type { Racer } from '../core/types';
import { worldOf } from '../career/worlds';
import { goldenSticker } from '../garage/packs/golden';
import { giveSticker } from '../garage/profile';
import { t, type Text } from '../i18n';
import { empty } from '../maps/world';
import { above, lift } from '../maps/stunts';
import { plan } from '../maps/track';
import { isLesson } from '../scenes/lessons';
import type { CarModel } from '../vehicles/model';
import { animalOf, type Animal } from './builds';
import { isCaught, noteCaught, noteTried, rides } from './finds';
import { createFigure, fetchFigure, type Figure } from './figure';
import { isHere, isNear } from './places';
import { forgetPrints, layPrints, updatePrints } from './prints';
import { RIDER, seatOf } from './seats';
import { lineUp, touches } from './runner';

// What a race shows of the golden animal of its world: prints at the start, himself next to the car and then ahead of it, and on the roof once he is caught.
const SIZE = 0.72; // on the road
const LEAP = 0.75; // seconds from the road to the roof
const BYE = 1.5; // seconds he waves at the finish

const NEWS: Readonly<Record<Animal, Text>> = { penguin: 'You have caught the golden penguin!', raccoon: 'You have caught the golden raccoon!', sloth: 'You have caught the golden sloth!' };

let animal: Animal = 'penguin';
let figure: Figure | null = null;
let prints: ReturnType<typeof layPrints> | null = null;
let riding = false;
let leap = 0; // seconds left of the jump onto the roof
let from = new Vector3();
let byes = 0;
let round = 0; // a file may arrive when the race it was meant for is over
/** The car that has caught him in this race. */
let caught = '';
export const caughtNow = (): Animal | null => (caught ? animal : null);

export function clearSecret(): void {
  round++;
  figure?.dispose();
  if (prints) {
    scene.remove(prints);
    empty(prints);
  }
  forgetPrints();
  [figure, prints, riding, leap, byes, caught, state.runner] = [null, null, false, 0, 0, '', null];
}

/** `newRunner` makes a car that nobody counts. */
export function startSecret(player: Racer, model: CarModel | undefined, newRunner: () => Racer): void {
  clearSecret();
  const world = worldOf(plan)?.id;
  const car = player.spec.name;
  if (!world || !model) return;
  const [near, here, mine] = [isNear(car, plan), isHere(car, plan, state.mode), isCaught(car, world)];
  if (!rides(car, world) && (mine || !near)) return;
  if (!mine) noteTried(car, plan, state.mode);
  const now = round;
  if (here && !mine) {
    const runner = newRunner();
    lineUp(runner, player);
    state.runner = runner;
  }
  animal = animalOf(world);
  void fetchFigure(animal).then((ready) => {
    if (!ready || now !== round) return;
    if (mine) return sitDown(model, car);
    if (!here) {
      prints = layPrints(animal, player);
      scene.add(prints);
      return;
    }
    figure = createFigure(animal, SIZE);
    figure.act('hidden');
    figure.update(0);
    scene.add(figure.root);
  });
}

function sitDown(model: CarModel, car: string): void {
  riding = true;
  figure ??= createFigure(animal, RIDER);
  figure.root.scale.setScalar(RIDER);
  figure.root.position.set(...seatOf(car));
  figure.root.quaternion.identity();
  figure.act('ride');
  model.body.add(figure.root);
}

/** 3: he jumps out of the snow, 2: he waves, 1: he lies down on his belly. */
function beforeStart(shown: Figure, runner: Racer): void {
  const { countdown } = state;
  const before = shown.pose;
  shown.act(countdown > 2.75 ? 'hidden' : countdown > 1.95 ? 'hop' : countdown > 1 ? 'wave' : 'flop');
  if (shown.pose === before) return;
  const at = above(runner);
  if (shown.pose === 'hop') {
    sound('squeak', runner);
    for (let i = 0; i < 9; i++) tyreSmoke(at.x, at.y, at.z);
    sparkle(at, '#ffd23a');
  }
  if (shown.pose === 'flop') sound('bounce', runner);
}

function follow(shown: Figure, runner: Racer): void {
  const waving = shown.pose === 'wave' && state.countdown > 0;
  shown.root.position.set(runner.x, runner.y, runner.z);
  // Far ahead he is drawn larger, otherwise he would soon be a dot.
  shown.root.scale.setScalar(SIZE * (1 + clamp((runner.progress - (state.player?.progress ?? 0) - 12) / 75, 0, 1.6)));
  // While he waves he looks back over his shoulder to the player.
  shown.root.rotation.set(0, runner.heading + (waving ? -2.5 : runner.finished ? Math.PI * 0.9 : 0), Math.atan(runner.slope) * (runner.air ? 0 : 1));
  lift(shown.root, runner.progress, runner.route);
}

function goldenTrail(runner: Racer): void {
  const { x, y, z } = above(runner, 0.5);
  const far = 1 + clamp((runner.progress - (state.player?.progress ?? 0)) / 60, 0, 2);
  trail({ x, y, z }, '#ffcf3a', 2.6 * far);
  sparkleOne(x, y, z, far);
}
const sparkleOne = (x: number, y: number, z: number, far: number): void => trail({ x: x + (Math.random() - 0.5) * 3 * far, y: y + Math.random() * 2 * far, z: z + (Math.random() - 0.5) * 3 * far }, '#fff2a0', 1.1 * far);

function catchHim(player: Racer, model: CarModel, shown: Figure): void {
  const world = worldOf(plan)?.id;
  if (!world) return;
  caught = player.spec.name;
  noteCaught(caught, world);
  giveSticker(goldenSticker(caught, animal));
  state.runner = null;
  state.news = isLesson() ? '' : t(NEWS[animal]);
  sound('caught');
  const at = above(player, 1.6);
  for (let i = 0; i < 4; i++) sparkle(at, i % 2 ? '#ffffff' : '#ffc63b');
  from = model.root.worldToLocal(shown.root.getWorldPosition(new Vector3()));
  leap = LEAP;
  shown.act('hop');
  model.body.add(shown.root);
}

/** From the road onto the roof in one jump. */
function landOnRoof(shown: Figure, model: CarModel, car: string, dt: number): void {
  leap -= dt;
  if (leap <= 0) return sitDown(model, car);
  const k = 1 - leap / LEAP;
  const [x, y, z] = seatOf(car);
  shown.root.position.set(from.x + (x - from.x) * k, from.y + (y - from.y) * k + Math.sin(k * Math.PI) * 2.6, from.z + (z - from.z) * k);
  shown.root.rotation.set(0, k * Math.PI * 2, 0);
  shown.root.scale.setScalar(SIZE + (RIDER - SIZE) * k);
}

/** At the finish he waves, then he is gone until the next race. */
function sayGoodbye(shown: Figure, runner: Racer, player: Racer, dt: number): void {
  runner.finished = true; // he brakes
  if (runner.speed > 6 && !player.finished) return;
  if (byes === 0) shown.act('wave');
  byes += dt;
  if (byes < BYE) return;
  if (shown.pose !== 'dive') {
    sound('squeak', runner);
    shown.act('dive');
    for (let i = 0; i < 8; i++) tyreSmoke(runner.x, runner.y, runner.z);
  }
  if (shown.since > 1.1) [shown.root.visible, state.runner] = [false, null];
}

export function updateSecret(player: Racer, model: CarModel | undefined, dt: number): void {
  if (prints) updatePrints(dt);
  if (!figure || !model) return;
  const { runner } = state;
  if (riding) figure.update(dt, model.sway.ahead, player.steer);
  else if (leap > 0) {
    landOnRoof(figure, model, player.spec.name, dt);
    figure.update(dt);
  } else if (runner) {
    if (state.countdown > 0) beforeStart(figure, runner);
    else if (runner.finished || player.finished) sayGoodbye(figure, runner, player, dt);
    else if (figure.pose !== 'slide') {
      figure.act('slide');
      sound('whistle', runner);
    }
    if (figure.pose === 'slide') goldenTrail(runner);
    follow(figure, runner);
    figure.update(dt, 0, runner.steer);
    if (state.countdown <= 0 && !player.finished && touches(player, runner)) catchHim(player, model, figure);
  }
}
