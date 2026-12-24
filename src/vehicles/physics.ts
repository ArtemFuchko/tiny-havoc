import { angleDelta, clamp, damp } from '../core/math';
import type { DriveInput, Racer } from '../core/types';
import { CURB, TRACK_LENGTH, WALL, headingAt, locate } from '../maps/track';

const TOP_SPEED = 34;
const BOOST_SPEED = 46;
const REVERSE_SPEED = 10;
const ACCEL = 24;
const BOOST_ACCEL = 40;
const BRAKE = 52;
const COAST = 9;
const TURN_RATE = 2.15; // radians per second at full lock
const GRIP = 7; // how fast sideways sliding dies out
const CAR_RADIUS = 1.75;

function turn(car: Racer, input: DriveInput, dt: number): void {
  // Steering eases in and snaps back faster, so taps are precise and holds are strong.
  car.steer += (input.steer - car.steer) * damp(input.steer === 0 ? 14 : 8, dt);
  const bite = clamp(car.speed / 9, -1, 1); // no turning on the spot, reversed in reverse
  car.heading -= car.steer * TURN_RATE * bite * dt;
  // Hands off the wheel: the car gently lines up with the road.
  if (car.isPlayer && input.steer === 0 && car.speed > 8) {
    const error = angleDelta(car.heading, headingAt(car.progress + 5));
    if (Math.abs(error) < 0.7) car.heading += error * damp(1.7, dt);
  }
}

function accelerate(car: Racer, input: DriveInput, top: number, dt: number): void {
  const limit = car.boosting ? BOOST_SPEED : top;
  if (input.throttle > 0 || car.boosting) {
    if (car.speed < limit) car.speed = Math.min(limit, car.speed + (car.boosting ? BOOST_ACCEL : ACCEL) * dt);
    else car.speed += (limit - car.speed) * damp(1.6, dt);
  } else if (input.throttle < 0) {
    car.speed = car.speed > 0 ? Math.max(0, car.speed - BRAKE * dt) : Math.max(-REVERSE_SPEED, car.speed - ACCEL * 0.6 * dt);
  } else {
    car.speed -= Math.sign(car.speed) * Math.min(Math.abs(car.speed), COAST * dt);
  }
}

/** Keeps the car between the barriers and updates its place on the track. */
function settle(car: Racer, dt: number): void {
  const spot = locate(car.x, car.z, car.sample);
  // Shortest way from the old place to the new one, so crossing the start line keeps counting up.
  const step = (spot.along - car.progress) / TRACK_LENGTH;
  car.progress += (step - Math.round(step)) * TRACK_LENGTH;
  car.sample = spot.sample;
  car.offset = spot.offset;
  if (Math.abs(car.offset) > CURB) car.speed *= 1 - 0.55 * dt;
  if (Math.abs(car.offset) <= WALL) return;
  // Slide along the wall instead of stopping dead.
  const side = Math.sign(car.offset);
  const excess = car.offset - side * WALL;
  car.x += spot.tz * excess;
  car.z -= spot.tx * excess;
  car.offset = side * WALL;
  const error = angleDelta(car.heading, Math.atan2(-spot.tz, spot.tx));
  if (Math.abs(error) < Math.PI / 2) car.heading += error * damp(5, dt);
  car.speed *= 1 - 1.3 * dt;
}

export function drive(car: Racer, input: DriveInput, dt: number, top = TOP_SPEED): void {
  car.boosting = input.boost;
  accelerate(car, input, top, dt);
  turn(car, input, dt);
  const sliding = Math.abs(car.steer) > 0.8 && car.speed > 26;
  const grip = damp(sliding ? GRIP * 0.6 : GRIP, dt);
  car.vx += (Math.cos(car.heading) * car.speed - car.vx) * grip;
  car.vz += (-Math.sin(car.heading) * car.speed - car.vz) * grip;
  car.x += car.vx * dt;
  car.z += car.vz * dt;
  settle(car, dt);
}

function bump(a: Racer, b: Racer, dt: number): void {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const distance = Math.hypot(dx, dz) || 0.01;
  const overlap = CAR_RADIUS * 2 - distance;
  if (overlap <= 0) return;
  const nx = dx / distance;
  const nz = dz / distance;
  const push = Math.min(overlap / 2, 9 * dt);
  a.x -= nx * push;
  a.z -= nz * push;
  b.x += nx * push;
  b.z += nz * push;
  const behind = nx * Math.cos(a.heading) - nz * Math.sin(a.heading) > 0 ? a : b;
  behind.speed *= 1 - 0.9 * dt;
  settle(a, 0);
  settle(b, 0);
}

/** Cars push each other apart instead of driving through. */
export function collide(cars: readonly Racer[], dt: number): void {
  cars.forEach((a, i) => cars.slice(i + 1).forEach((b) => bump(a, b, dt)));
}
