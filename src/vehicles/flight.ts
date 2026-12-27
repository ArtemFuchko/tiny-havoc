import { clamp } from '../core/math';
import type { Racer } from '../core/types';
import { edgesAt } from '../maps/curls';
import { TRACK_LENGTH, indexAt, locate, pointAt, solidFrom, type TrackSpot } from '../maps/track';

// Heights: ramps, flying, landing and falling into a hole.
const GRAVITY = 32;
const LIP = 0.35; // a road that drops more than this in one step lets the car fly
const LEDGE = 2.6; // a car this far under the edge of the road hits the wall and keeps falling
const VOID = 11; // metres below the road where a fall is over
const RESTART_SPEED = 13;
const HARD = 0.6; // share of the speed left after a fall from a bridge
const SAFE_AFTER_FALL = 1.6;

/** Height of the road under a car, or null over a hole. */
const groundUnder = (spot: TrackSpot): number | null => (spot.solid ? spot.y : null);

/** Puts a fallen car back on the road behind the hole. The fall itself and the slow start cost about two seconds. */
function putBack(car: Racer): void {
  const at = solidFrom(car.progress, car.route) + 4;
  const p = pointAt(at, car.route);
  car.progress = at;
  Object.assign(car, { x: p.x, y: p.y, z: p.z, vy: 0, air: false, heading: Math.atan2(-p.tz, p.tx), speed: RESTART_SPEED, steer: 0, offset: 0, road: p.y, stun: 0, jolt: 0, turbo: 0, pulled: 0 });
  car.vx = p.tx * RESTART_SPEED;
  car.vz = p.tz * RESTART_SPEED;
  car.sample = locate(p.x, p.z, car.sample, car.route, 60).sample;
  car.immune = Math.max(car.immune, SAFE_AFTER_FALL);
}

/** Whoever falls through the missing middle of a bridge comes down on the main road and drives on there. */
function fallThrough(car: Racer): boolean {
  const below = locate(car.x, car.z, indexAt(car.progress), 0, 70);
  const [left, right] = edgesAt(below.along);
  if (below.offset < left - 1 || below.offset > right + 1) return false;
  if (car.y > below.y) return true;
  const step = (below.along - car.progress) / TRACK_LENGTH;
  car.progress += (step - Math.round(step)) * TRACK_LENGTH;
  Object.assign(car, { route: 0, detour: 0, sample: below.sample, offset: below.offset, y: below.y, road: below.y, vy: 0, air: false, bump: 1 });
  car.speed *= HARD;
  return true;
}

/** Moves the car up and down. Call it after the car has moved and `spot` is its place on the road. */
export function rideHeights(car: Racer, spot: TrackSpot, dt: number): void {
  const ground = groundUnder(spot);
  car.road = spot.y;
  car.slope = spot.slope;
  const along = Math.max(0, car.vx * spot.tx + car.vz * spot.tz);
  if (!car.air) {
    const drop = ground === null ? Infinity : car.y - ground;
    if (ground !== null && drop < LIP + Math.abs(spot.slope) * along * dt * 1.5) {
      car.y = ground;
      car.vy = spot.slope * along;
      return;
    }
    car.air = true;
  }
  car.vy -= GRAVITY * dt;
  car.y += car.vy * dt;
  if (ground !== null && car.y <= ground && car.y > ground - LEDGE) {
    car.bump = clamp(-car.vy / 20, 0, 1);
    car.y = ground;
    car.air = false;
    car.vy = spot.slope * along;
  } else if (car.route && car.y < spot.y - LEDGE && fallThrough(car)) return;
  else if (car.y < spot.y - VOID) putBack(car);
}
