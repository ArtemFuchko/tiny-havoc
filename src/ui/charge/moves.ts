import * as THREE from 'three';
import type { Frame } from './layouts';
import type { Spot } from './places';

// How the parts of a frame come, live and leave. Every kind of car has its own way: iron slams shut, hearts pop up, fire and leaves grow, tyres roll in.
const COMES = { slam: 0.24, pop: 0.46, grow: 0.5, roll: 0.55 } as const; // seconds for one part
const LEAVES = 0.34;
const FLIGHT = 1.7; // seconds from the edge until a spark is gone
const SPARK = 0.16; // share of the time a lightning can be seen

const bump = (k: number, strength: number): number => 1 + (strength + 1) * (k - 1) ** 3 + strength * (k - 1) ** 2; // shoots a little over its goal
const chance = (n: number): number => Math.abs(Math.sin(n * 91.7) * 47453.5) % 1;
const part = (n: number): number => n - Math.floor(n);
export const isGone = (gone: number): boolean => gone > LEAVES;

/** The iron shakes the whole frame when it arrives. */
export const shakeOf = (frame: Frame, age: number): number => (frame.comes === 'slam' && age > 0.1 && age < 1 ? 0.075 * Math.exp(-(age - 0.1) * 3.4) : 0);

const [place, turn, size, tilt] = [new THREE.Vector3(), new THREE.Quaternion(), new THREE.Vector3(), new THREE.Euler()];

/** `age`: seconds since the super is ready, `gone`: since it was used (0 while it waits), `time` runs all the time. */
export function pose(out: THREE.Matrix4, spot: Spot, frame: Frame, age: number, gone: number, time: number): void {
  const { phase, life, inward } = spot;
  const k = Math.max(0, Math.min(1, (age - spot.delay) / COMES[frame.comes]));
  let [x, y, angle, wide, high, flip] = [spot.x, spot.y, spot.angle, spot.size, spot.size, 0];
  const inwards = (by: number): void => void ([x, y] = [x + inward[0] * by, y + inward[1] * by]);
  const grow = (by: number): void => void ([wide, high] = [wide * by, high * by]);

  if (life === 'flame') {
    high *= 1 + 0.17 * Math.sin(time * 9 + phase) + 0.1 * Math.sin(time * 17 + phase * 2.1);
    wide *= 1 + 0.06 * Math.sin(time * 13 + phase);
    angle += 0.1 * Math.sin(time * 6 + phase * 1.7);
  } else if (life === 'puff') {
    grow(1 + 0.1 * Math.sin(time * 2.1 + phase));
    angle += time * (phase > Math.PI ? 0.3 : -0.3) + phase;
    inwards(0.14 * Math.sin(time * 1.6 + phase * 1.3));
  } else if (life === 'beat') {
    grow(1 + 0.24 * Math.max(0, Math.sin(time * 5.4 - spot.delay * 9)) ** 4);
    angle += 0.09 * Math.sin(time * 2.3 + phase);
  } else if (life === 'spin') angle += time * (spot.x > 0 ? 8 : -8);
  else if (life === 'coin') {
    const turning = Math.min(1, part(time * 0.3 + phase) * 2.6);
    flip = Math.PI * 2 * turning * turning * (3 - 2 * turning);
    inwards(0.09 * Math.sin(time * 2 + phase));
  } else if (life === 'sway') angle += 0.055 * Math.sin(time * 1.9 + phase);
  else if (life === 'rattle' && Math.sin(time * 2.3 + phase) > 0.25) {
    angle += 0.014 * Math.sin(time * 61 + phase);
    inwards(0.022 * Math.sin(time * 47 + phase));
  } else if (life === 'spark') {
    const turns = time * 1.3 + phase;
    const luck = chance(Math.floor(turns) + phase);
    grow(part(turns) < SPARK ? 0.7 + luck * 0.6 : 0);
    angle += (luck - 0.5) * 1.2;
  } else if (life === 'fly') {
    const way = part(time / FLIGHT + phase);
    inwards(way * 1.1);
    y += way * way * 0.9;
    angle += way * 2.2 * (phase > Math.PI ? 1 : -1);
    grow(Math.min(1, way * 6) * (1 - way) ** 0.7);
  }

  if (k < 1) {
    if (frame.comes === 'slam') inwards(-(1 - k * k) * 2.6);
    else if (frame.comes === 'pop') {
      grow(Math.max(0, bump(k, 2.4)));
      angle += (1 - k) * 1.6;
    } else if (frame.comes === 'grow') [wide, high] = [wide * (0.45 + 0.55 * bump(k, 1.2)), high * Math.max(0, bump(k, 2.2))];
    else {
      inwards(-(1 - bump(k, 1.4)) * 2.6);
      angle += (1 - k) ** 2 * 5 * (spot.x > 0 ? 1 : -1);
      grow(0.5 + 0.5 * k);
    }
  }
  if (gone > 0) {
    const out_ = Math.min(1, gone / LEAVES);
    inwards(-out_ * out_ * 3.2);
    angle += out_ * out_ * 0.7 * (phase > Math.PI ? 1 : -1);
  }
  const small = k > 0 ? 1 : 0;
  out.compose(place.set(x, y, spot.z), turn.setFromEuler(tilt.set(0, flip, angle, 'ZYX')), size.set(wide * small, high * small, Math.max(wide, high) * small));
}

/** How bright whatever shines by itself is, 0 to 1 and a little more. */
export function lampOf(frame: Frame, age: number, time: number): number {
  if (frame.lamp === 'neon') return age < 0.9 ? (chance(Math.floor(age * 22)) > 0.45 ? 1.1 : 0.12) : part(time * 0.31) < 0.05 ? 0.35 : 1;
  if (frame.lamp === 'turn') return 0.25 + 1.0 * Math.max(0, Math.cos(time * 7)) ** 2;
  if (frame.lamp === 'aim') return age < 1.1 ? (part(age * 5.5) < 0.5 ? 1.2 : 0.2) : 0.8 + 0.2 * Math.sin(time * 4);
  return 1;
}
