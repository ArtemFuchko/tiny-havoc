import { angleDelta, clamp, damp } from '../core/math';
import { pace } from '../core/pace';
import { isBoosting, type DriveInput, type Racer } from '../core/types';
import { WALL_WAY, curled, edgesAt, stretchAt, tiltAt } from '../maps/curls';
import { isPipe } from '../maps/pipes';
import { advance } from '../maps/stunts';
import { TRACK_LENGTH, backOnMain, follow, headingAt, meet, pointAt, roadFor, routeInfo, type TrackSpot } from '../maps/track';
import { rideHeights } from './flight';
import { PULL, WAKE } from './slipstream';

// Speeds and strengths at the usual pace, a fast track makes all of them greater.
const BOOST_SPEED = 13; // added to the usual top speed
const SLIDES = 2; // a spinning car slides on and loses its speed gradually, down to nothing when the spin is over: 1 evenly, more is harder at first
const REVERSE_SPEED = 10;
const ACCEL = 24;
const BOOST_ACCEL = 42;
const BRAKE = 60;
const COAST = 9;
const TURN_RATE = 1.3; // radians per second at full lock
const STEER_IN = 3.4; // low: a held button builds the turn up gradually
const STEER_OUT = 11; // high: letting go straightens the car at once
const ROAD_ASSIST = 0.2; // share of the bend the car follows by itself, nothing where the road forks
const LINE_UP = 0.8; // how fast a car lines up with the road when nobody steers
const HELD = { bend: 1, lineUp: 3, inward: 0.03 }; // the same in a loop and a spiral of its own: there is nowhere else to go
const AIR_CONTROL = 0.3; // share of the steering left while flying
const GRIP = 6.5; // how fast sideways sliding dies out
const BODY = 1.2; // each car is two circles of this radius
const TALL = 1.8;
const SLIDE = 46; // how hard a wall pulls a car down
const HOLDS = 40; // m/s at which it hardly does any more
const BEND = 100; // metres, radius of a usual bend with a wall: high up on it a car is as much faster as its way around the outside is longer
const BODY_REACH = 1.15; // ... this far ahead of and behind its centre

function turn(car: Racer, input: DriveInput, dt: number): void {
  const easing = input.steer === 0 || Math.sign(input.steer) !== Math.sign(car.steer || input.steer) ? STEER_OUT : STEER_IN;
  car.steer += (input.steer - car.steer) * damp(easing, dt);
  const { heading: road, fork } = roadFor(car.progress + 4, car.route, car.heading);
  const away = angleDelta(road, car.heading); // positive: nose points left of the road
  // The further the nose is from the road, the weaker further turning gets, so holding a button never spins the car.
  const outward = Math.max(0, -car.steer * away);
  const authority = 1 - clamp((outward - 0.35) / 0.55, 0, 0.92);
  const bite = clamp(car.speed / 12, -1, 1); // no turning on the spot, reversed in reverse
  car.heading -= car.steer * TURN_RATE * pace.now * authority * bite * (car.air ? AIR_CONTROL : 1) * dt;
  if (!car.isPlayer || car.finished || car.speed < 8 || Math.abs(away) > 1.2) return;
  const bend = fork ? 0 : angleDelta(headingAt(car.progress, car.route), headingAt(car.progress + 6, car.route)) / 6;
  const held = car.route > 0 && !isPipe(car.route) && curled(car.progress, car.route);
  car.heading += bend * car.speed * (held ? HELD.bend : ROAD_ASSIST) * dt;
  // Hands off: line up with the road, in a loop also drift back to its middle instead of scraping along the edge.
  const inward = held ? clamp(car.offset * HELD.inward, -0.16, 0.16) : 0;
  if (input.steer === 0) car.heading -= (away - inward) * damp(held ? HELD.lineUp : LINE_UP, dt);
}

/** What a wall adds to the top speed, so the way over it is no detour. */
const banked = ({ progress, offset, route }: Racer): number => (route ? 0 : (tiltAt(progress, offset, route) / WALL_WAY.steep) * (offset / BEND));

function accelerate(car: Racer, input: DriveInput, dt: number): void {
  if (car.air) return; // wheels have nothing to push against
  const boosting = isBoosting(car);
  const limit = car.top * (1 + PULL * car.draft + WAKE * car.wake + banked(car)) + (boosting ? BOOST_SPEED * pace.now ** 0.4 : 0);
  if (input.throttle > 0 || boosting) {
    if (car.speed < limit) car.speed = Math.min(limit, car.speed + (boosting ? BOOST_ACCEL : ACCEL) * pace.now * dt);
    else car.speed += (limit - car.speed) * damp(1.6, dt);
  } else if (input.throttle < 0) {
    car.speed = car.speed > 0 ? Math.max(0, car.speed - BRAKE * dt) : Math.max(-REVERSE_SPEED, car.speed - ACCEL * pace.now * 0.6 * dt);
  } else {
    car.speed -= Math.sign(car.speed) * Math.min(Math.abs(car.speed), COAST * dt);
  }
}

/** Keeps the car between the guardrails and updates its place on the track. */
function settle(car: Racer, dt: number): TrackSpot {
  const edgeOf = ({ along, route, offset }: TrackSpot): number => edgesAt(along, route)[offset < 0 ? 0 : 1];
  let spot = follow(car.x, car.z, car.sample, car.route);
  if (Math.abs(spot.offset) > Math.abs(edgeOf(spot))) {
    // Nothing stops him where the main road still lies beside this way, also on its wall.
    const main = backOnMain(car.x, car.z, spot);
    if (main && Math.abs(main.offset) <= Math.abs(edgeOf(main))) spot = main;
  }
  const edge = edgeOf(spot);
  // Shortest way from the old place to the new one, so crossing the start line keeps counting up.
  const step = (spot.along - car.progress) / TRACK_LENGTH;
  car.progress += (step - Math.round(step)) * TRACK_LENGTH;
  car.sample = spot.sample;
  car.route = spot.route;
  car.offset = spot.offset;
  if (Math.abs(car.offset) <= Math.abs(edge)) return spot;
  // Slide along the rail instead of stopping dead.
  const excess = car.offset - edge;
  car.x += spot.tz * excess;
  car.z -= spot.tx * excess;
  car.offset = edge;
  const error = angleDelta(car.heading, Math.atan2(-spot.tz, spot.tx));
  if (Math.abs(error) < Math.PI / 2) car.heading += error * damp(5, dt);
  car.speed *= 1 - 0.9 * dt;
  return spot;
}

/** A wall pulls cars back down to the road: a fast one hardly feels it, a slow one slides. */
function slideDown(car: Racer, dt: number): void {
  const tilt = tiltAt(car.progress, car.offset, car.route);
  if (!tilt || car.air) return;
  const pull = (Math.abs(tilt) > Math.PI / 2 ? Math.sign(tilt) : Math.sin(tilt)) * SLIDE * (1.12 - clamp(car.speed / HOLDS, 0, 1)) * dt;
  const { tx, tz } = pointAt(car.progress, car.route);
  car.vx += tz * pull;
  car.vz -= tx * pull;
}

export function drive(car: Racer, input: DriveInput, dt: number): void {
  const spinning = car.stun > 0;
  car.throttle = spinning ? 0 : input.throttle;
  if (spinning) {
    if (!car.air) car.speed *= (car.stun / (car.stun + dt)) ** SLIDES;
    car.steer = 0;
  } else {
    accelerate(car, input, dt);
    turn(car, car.confused > 0 ? { ...input, steer: -input.steer } : input, dt);
  }
  const grip = damp(GRIP * pace.now * routeInfo(car.route).grip, dt);
  car.vx += (Math.cos(car.heading) * car.speed - car.vx) * grip;
  car.vz += (-Math.sin(car.heading) * car.speed - car.vz) * grip;
  slideDown(car, dt);
  advance(car, car.progress, car.route, dt);
  rideHeights(car, settle(car, dt), dt);
}

function bump(a: Racer, b: Racer, dt: number, onTouch: (a: Racer, b: Racer) => void): void {
  if (a.stun > 0 || b.stun > 0) return; // nobody piles up behind a spinning car
  if (Math.abs(a.y - b.y) > TALL || !meet(a, b)) return; // one flies over the other
  if (Math.hypot(b.x - a.x, b.z - a.z) > (BODY + BODY_REACH) * 2) return;
  let touching = false;
  // In a loop two cars are further apart than on the flat map.
  const long = stretchAt(a.progress, a.route);
  const { tx, tz } = pointAt(a.progress, a.route);
  for (const i of [-BODY_REACH, BODY_REACH]) {
    for (const j of [-BODY_REACH, BODY_REACH]) {
      const spare = ((b.x - a.x) * tx + (b.z - a.z) * tz) * (long - 1);
      const dx = b.x + tx * spare + Math.cos(b.heading) * j - a.x - Math.cos(a.heading) * i;
      const dz = b.z + tz * spare - Math.sin(b.heading) * j - a.z + Math.sin(a.heading) * i;
      const distance = Math.hypot(dx, dz) || 0.01;
      const overlap = BODY * 2 - distance;
      if (overlap <= 0) continue;
      touching = true;
      const push = (overlap / 2) * damp(24, dt) / distance / long;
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
