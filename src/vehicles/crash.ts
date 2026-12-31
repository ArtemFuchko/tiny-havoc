import { sound } from '../audio/sounds';
import { dust, soot } from '../core/fx';
import { clamp, damp } from '../core/math';
import { camera, scene } from '../core/renderer';
import type { Racer } from '../core/types';
import { above } from '../maps/stunts';
import type { CarModel } from './model';
import { fly, gather, mend, shatter } from './wreck';

// When a car falls to pieces and when it is whole again. Whoever has lost all armor spins on its belly while wheels and roof fly
// around, then everything jumps back onto it. Of a car that has blown up a black wreck is left for a while.
const BACK = 0.36; // seconds before the end of the spin
const SEEN = 120; // metres, nobody sees more of a car that is further away
const HARDER = 1.3; // a car that blows up throws its parts further
const [LIES, LEAVES] = [4.6, 0.4]; // seconds a wreck lies there, and until it is gone
const LEAP = { up: 11, down: 32, time: 0.69, turns: Math.PI * 2 }; // the wreck jumps once and turns over
const BURNT = 0.13; // what is left of its colours

/** Before the model is put to its place: here the parts come off. */
export function takeApart(car: Racer, model: CarModel): void {
  const broken = car.out || (car.broken && car.stun > BACK);
  if (!broken || model.wreck || model.burning > 0) return;
  if (Math.hypot(car.x - camera.position.x, car.z - camera.position.z) > SEEN) return;
  model.wreck = shatter(model, car, model.lastSpeed, car.out ? HARDER : 1);
  model.belly = Math.max(0, (model.wreck.whole[0]?.[0].geometry.boundingBox?.min.y ?? 0) - 0.05);
}

/** A wreck jumps up, turns over, burns and shrinks to nothing. */
function burn(car: Racer, model: CarModel, dt: number): void {
  const since = (model.burning += dt);
  const flight = clamp(since / LEAP.time, 0, 1);
  const { root, body, paint } = model;
  root.position.y += Math.max(0, LEAP.up * since - (LEAP.down / 2) * since * since);
  body.rotation.x = flight * flight * (3 - 2 * flight) * LEAP.turns + 0.12;
  paint.color.setScalar(Math.max(BURNT, 1 - since * 5));
  root.scale.setScalar(clamp((LIES - since) / LEAVES, 0.001, 1));
  model.wreck?.parts.forEach(({ it }) => it.scale.setScalar(root.scale.x));
  if (since < LIES - 1 && Math.random() < dt * 30) {
    const { x, y, z } = above(car, 0.9);
    soot(x, y + root.position.y - car.y, z);
  }
  if (since > LIES) repair(model);
}

/** After the model has got its place. */
export function moveParts(car: Racer, model: CarModel, dt: number): void {
  const { wreck, body } = model;
  model.sunk += ((wreck ? model.belly : 0) - model.sunk) * damp(16, dt);
  body.position.y -= model.sunk;
  if (!wreck) return;
  if (car.out) {
    fly(wreck, dt);
    burn(car, model, dt);
  } else if (car.stun > BACK) fly(wreck, dt);
  else if (car.stun > 0) gather(wreck, 1 - car.stun / BACK);
  else {
    repair(model);
    const { x, y, z } = above(car);
    for (let i = 0; i < 7; i++) dust(x, y, z);
    sound('boing', car);
    car.jolt = Math.max(car.jolt, 0.4);
  }
}

/** Puts everything back, also when the race is over before. */
export function repair(model: CarModel): void {
  if (!model.wreck) return;
  model.wreck.parts.forEach(({ it }) => scene.remove(it));
  mend(model, model.wreck);
  model.wreck = null;
}
