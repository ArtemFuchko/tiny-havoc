import { angleDelta, clamp, damp } from '../core/math';
import { isBoosting, type DriveInput, type Racer } from '../core/types';
import { GRASS, TRACK_LENGTH, follow, headingAt, routeInfo, type TrackSpot } from '../maps/track';
import { rideHeights } from './flight';

const BOOST_SPEED = 13; // added to the usual top speed
const SPIN_BRAKE = 7; // how hard a spinning car stops
const REVERSE_SPEED = 10;
const ACCEL = 24;
const BOOST_ACCEL = 42;
const BRAKE = 60;
const COAST = 9;
const TURN_RATE = 1.3; // radians per second at full lock
const STEER_IN = 3.4; // low: a held button builds the turn up gradually
const STEER_OUT = 11; // high: letting go straightens the car at once
const ROAD_ASSIST = 0.45; // share of the bend the car follows by itself
const AIR_CONTROL = 0.3; // share of the steering left while flying
const GRIP = 6.5; // how fast sideways sliding dies out
const BODY = 1.2; // each car is two circles of this radius
const TALL = 1.8;
const BODY_REACH = 1.15; // ... this far ahead of and behind its centre

function turn(car: Racer, input: DriveInput, dt: number): void {
  const easing = input.steer === 0 || Math.sign(input.steer) !== Math.sign(car.steer || input.steer) ? STEER_OUT : STEER_IN;
  car.steer += (input.steer - car.steer) * damp(easing, dt);
  const road = headingAt(car.progress + 4, car.route);
  const away = angleDelta(road, car.heading); // positive: nose points left of the road
  // The further the nose is from the road, the weaker further turning gets, so holding a button never spins the car.
  const outward = Math.max(0, -car.steer * away);
  const authority = 1 - clamp((outward - 0.35) / 0.55, 0, 0.92);
  const bite = clamp(car.speed / 12, -1, 1); // no turning on the spot, reversed in reverse
  car.heading -= car.steer * TURN_RATE * authority * bite * (car.air ? AIR_CONTROL : 1) * dt;
  if (!car.isPlayer || car.finished || car.speed < 8 || Math.abs(away) > 1.2) return;
  const bend = angleDelta(headingAt(car.progress, car.route), headingAt(car.progress + 6, car.route)) / 6;
  car.heading += bend * car.speed * ROAD_ASSIST * dt;
  if (input.steer === 0) car.heading -= away * damp(1.9, dt); // hands off: line up with the road
}

function accelerate(car: Racer, input: DriveInput, dt: number): void {
  if (car.air) return; // wheels have nothing to push against
  const boosting = isBoosting(car);
  const limit = car.top + (boosting ? BOOST_SPEED : 0);
  if (input.throttle > 0 || boosting) {
    if (car.speed < limit) car.speed = Math.min(limit, car.speed + (boosting ? BOOST_ACCEL : ACCEL) * dt);
    else car.speed += (limit - car.speed) * damp(1.6, dt);
  } else if (input.throttle < 0) {
    car.speed = car.speed > 0 ? Math.max(0, car.speed - BRAKE * dt) : Math.max(-REVERSE_SPEED, car.speed - ACCEL * 0.6 * dt);
  } else {
    car.speed -= Math.sign(car.speed) * Math.min(Math.abs(car.speed), COAST * dt);
  }
}

/** Keeps the car between the guardrails and updates its place on the track. */
function settle(car: Racer, dt: number): TrackSpot {
  const spot = follow(car.x, car.z, car.sample, car.route);
  const { half, open } = routeInfo(spot.route);
  // Shortest way from the old place to the new one, so crossing the start line keeps counting up.
  const step = (spot.along - car.progress) / TRACK_LENGTH;
  car.progress += (step - Math.round(step)) * TRACK_LENGTH;
  car.sample = spot.sample;
  car.route = spot.route;
  car.offset = spot.offset;
  if (!car.route && !car.air && Math.abs(car.offset) > GRASS) car.speed *= 1 - 0.6 * dt;
  if (open || Math.abs(car.offset) <= half) return spot;
  // Slide along the rail instead of stopping dead.
  const side = Math.sign(car.offset);
  const excess = car.offset - side * half;
  car.x += spot.tz * excess;
  car.z -= spot.tx * excess;
  car.offset = side * half;
  const error = angleDelta(car.heading, Math.atan2(-spot.tz, spot.tx));
  if (Math.abs(error) < Math.PI / 2) car.heading += error * damp(5, dt);
  car.speed *= 1 - 0.9 * dt;
  return spot;
}

export function drive(car: Racer, input: DriveInput, dt: number): void {
  const spinning = car.stun > 0;
  car.throttle = spinning ? 0 : input.throttle;
  if (spinning) {
    if (!car.air) car.speed *= 1 - damp(SPIN_BRAKE, dt);
    car.steer = 0;
  } else {
    accelerate(car, input, dt);
    turn(car, car.confused > 0 ? { ...input, steer: -input.steer } : input, dt);
  }
  const grip = damp(GRIP, dt);
  car.vx += (Math.cos(car.heading) * car.speed - car.vx) * grip;
  car.vz += (-Math.sin(car.heading) * car.speed - car.vz) * grip;
  car.x += car.vx * dt;
  car.z += car.vz * dt;
  rideHeights(car, settle(car, dt), dt);
}

function bump(a: Racer, b: Racer, dt: number, onTouch: (a: Racer, b: Racer) => void): void {
  if (a.stun > 0 || b.stun > 0) return; // nobody piles up behind a spinning car
  if (Math.abs(a.y - b.y) > TALL) return; // one flies over the other
  if (Math.hypot(b.x - a.x, b.z - a.z) > (BODY + BODY_REACH) * 2) return;
  let touching = false;
  for (const i of [-BODY_REACH, BODY_REACH]) {
    for (const j of [-BODY_REACH, BODY_REACH]) {
      const dx = b.x + Math.cos(b.heading) * j - a.x - Math.cos(a.heading) * i;
      const dz = b.z - Math.sin(b.heading) * j - a.z + Math.sin(a.heading) * i;
      const distance = Math.hypot(dx, dz) || 0.01;
      const overlap = BODY * 2 - distance;
      if (overlap <= 0) continue;
      touching = true;
      const push = (overlap / 2) * damp(24, dt) / distance;
      a.x -= dx * push;
      a.z -= dz * push;
      b.x += dx * push;
      b.z += dz * push;
    }
  }
  if (!touching) return;
  onTouch(a, b);
  const behind = a.progress < b.progress ? a : b;
  const ahead = behind === a ? b : a;
  if (behind.speed > ahead.speed) behind.speed += (ahead.speed - behind.speed) * damp(4, dt);
  settle(a, 0);
  settle(b, 0);
}

/** Cars push each other apart instead of driving through. */
export function collide(cars: readonly Racer[], dt: number, onTouch: (a: Racer, b: Racer) => void): void {
  cars.forEach((a, i) => cars.slice(i + 1).forEach((b) => bump(a, b, dt, onTouch)));
}
