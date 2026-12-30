import { worldOf, type WorldId } from '../career/worlds';
import { clamp, damp, angleDelta } from '../core/math';
import { pace } from '../core/pace';
import { state } from '../core/state';
import type { Racer } from '../core/types';
import { edgesAt } from '../maps/curls';
import { RACE, headingAt, plan, pointAt } from '../maps/track';
import { drive } from '../vehicles/physics';
import { speedOf } from '../vehicles/specs';

// Somebody golden drives the whole race ahead of the player, by the same rules as a car: as fast as the best rival, the same in every league. Nobody can hit or slow him, and he never waits.
const LEAPS = 0.7; // share of the top speed he has at once when the race starts
/** Share of the usual top speed, measured on the place of every car: a strong driver catches him in about every third race. */
const SPEED: Readonly<Record<WorldId, Readonly<Record<string, number>>>> = {
  winter: { Speedster: 1.05, Tank: 1.003, Nightrider: 0.988, Drifter: 1.02, Pirate: 1, Cute: 1.026, Rebel: 0.977, Military: 1.013 },
  yard: { Speedster: 1.03, Tank: 1.018, Nightrider: 0.99, Drifter: 0.983, Pirate: 0.965, Cute: 1, Rebel: 0.998, Military: 1.004 },
  jungle: { Speedster: 1.006, Tank: 1.011, Nightrider: 0.988, Drifter: 0.986, Pirate: 0.996, Cute: 0.991, Rebel: 0.996, Military: 0.999 },
};
const DRIFTS = 5.5; // metres a bend carries him outwards
const AWAY = 3; // seconds after the start until he can be caught, before that he only stands next to the car
const REACH = { along: 3.7, aside: 2.7, up: 2.6 };

/** `car` is a racer that nobody counts; it stands next to the rear wheel of the player. */
export function lineUp(car: Racer, player: Racer): void {
  const side = player.offset > 0 ? 1 : -1; // on the outside there is more room
  const progress = player.progress - 1.2;
  const p = pointAt(progress);
  const offset = player.offset + side * 2.6;
  Object.assign(car, { x: p.x - p.tz * offset, z: p.z + p.tx * offset, y: p.y, road: p.y, progress, offset, line: offset, heading: headingAt(progress), top: (speedOf(car.spec) / 5) * (SPEED[worldOf(plan)?.id ?? 'winter']?.[car.spec.name] ?? 1) * pace.now });
}

export function runAhead(car: Racer, dt: number): void {
  if (car.speed === 0 && !car.finished) car.speed = car.top * LEAPS;
  const bend = angleDelta(headingAt(car.progress + 12), headingAt(car.progress + 60)); // positive: to the left
  const wanted = Math.sin(car.progress / 210) * 3 + clamp(bend * 9, -1, 1) * DRIFTS;
  const [low, high] = edgesAt(car.progress + car.speed * 0.3);
  car.line += (clamp(wanted, low + 4, high - 4) - car.line) * damp(0.9, dt);
  const p = pointAt(car.progress + 9 + car.speed * 0.3);
  const target = Math.atan2(-(p.z + p.tx * car.line - car.z), p.x - p.tz * car.line - car.x);
  drive(car, { steer: clamp(-angleDelta(car.heading, target) * 4, -1, 1), throttle: car.finished ? -1 : 1 }, dt);
  if (car.finished) car.speed = Math.max(0, car.speed);
  else if ((state.mode === 'race' || state.mode === 'ghost') && car.progress >= RACE) car.finished = true;
}

/** Whoever touches him has caught him, there is no need to win the race. */
export function touches(player: Racer, car: Racer): boolean {
  return state.elapsed > AWAY && !player.out && player.route === car.route && Math.abs(car.progress - player.progress) < REACH.along && Math.abs(car.offset - player.offset) < REACH.aside && Math.abs(car.y - player.y) < REACH.up;
}
