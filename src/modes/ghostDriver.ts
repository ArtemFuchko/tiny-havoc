import { steerAlone } from '../ai/rivals';
import { angleDelta, clamp } from '../core/math';
import { state } from '../core/state';
import type { Racer } from '../core/types';
import { RACE, headingAt, routeInfo } from '../maps/track';
import { drive } from '../vehicles/physics';

// Whoever drives as the ghost while the player has no good drive of his own: a real car with the physics of all others, so it jumps, drives through loops
// and takes the ways beside the road. Only its speed is ruled by the clock: it is at the finish exactly in the time of a medal.
const START = 1.3; // seconds until it is at full speed: less than any car, so it is ahead from the first metre and has to be caught
const BENDS = [0.4, 0.7, 1] as const; // how much of the inside of a bend it takes, for every medal
const EYES = 160; // metres it looks ahead
const FROM = -5; // metres, the first place of the grid
const CATCHES = 0.9; // how fast it makes good for lost metres, a share of them per second

const topOf = (seconds: number): number => (RACE - FROM) / (seconds - START / 2);
/** Where it should be after `now` seconds. */
const paced = (seconds: number, now: number): number => FROM + topOf(seconds) * (now < START ? now ** 2 / (2 * START) : now - START / 2);

/** Its line through the bends, metres from the middle: it shows how to drive them. */
function lineAt(metres: number, share: number): number {
  let turn = 0;
  for (let d = -20; d < EYES; d += 10) turn += angleDelta(headingAt(metres + d), headingAt(metres + d + 10)) * (d < EYES * 0.6 ? 1 : 0.5);
  return clamp(-turn * 1.6, -1, 1) * (routeInfo(0).half - 2.4) * share;
}

/** `seconds`: when it has to be at the finish, `level`: which medal this is, 0 to 2. */
export function driveGhost(car: Racer, seconds: number, level: number, dt: number): void {
  if (dt <= 0) return;
  const rate = topOf(seconds) * Math.min(1, state.elapsed / START);
  car.top = clamp(rate + (paced(seconds, state.elapsed) - car.progress) * CATCHES, rate * 0.75, rate * 1.3 + 4);
  if (!car.air) car.speed += clamp(car.top - car.speed, -90 * dt, 260 * dt);
  drive(car, steerAlone(car, lineAt(car.progress + car.speed * 0.4, BENDS[level] ?? 1), dt), dt);
}
