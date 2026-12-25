import { angleDelta, clamp, damp } from '../core/math';
import { state } from '../core/state';
import type { DriveInput, Racer } from '../core/types';
import { WALL, onRoute, pointAt, routeCount, routeInfo, TRACK_LENGTH } from '../maps/track';
import { activeHazards, gapTo } from '../weapons/hazards';
import { flying } from '../weapons/projectiles';

const CAR_GAP = 3.4; // sideways room a rival wants when passing
const NOTICES = 0.6; // share of dangers on the road a rival sees in time

/** The same rival always decides the same way about the same danger. */
const notices = (car: Racer, x: number): boolean => Math.abs(Math.sin(x * 12.9898 + car.lane * 78.233) * 43758.5453) % 1 < NOTICES;

/** Where to go to miss oil, mines and strike marks ahead; null when the road is clear. */
function dodgeDanger(car: Racer): number | null {
  for (const h of activeHazards()) {
    const gap = gapTo(h, car);
    if (h.owner === car || h.hunting > 0 || gap < 0 || gap > 48 || !notices(car, h.progress)) continue;
    if (Math.abs(car.line - h.offset) < h.across + 1.6) return h.offset + (h.offset > 0 ? -1 : 1) * (h.across + 2.4);
  }
  for (const s of flying()) {
    if (s.kind !== 'mine' || s.owner === car || !notices(car, s.x)) continue;
    const dx = s.x - car.x;
    const dz = s.z - car.z;
    const ahead = dx * Math.cos(car.heading) - dz * Math.sin(car.heading);
    const side = dx * Math.sin(car.heading) + dz * Math.cos(car.heading);
    if (ahead > 0 && ahead < 36 && Math.abs(side) < 3.4) return car.offset - Math.sign(side || 1) * 4;
  }
  return null;
}

/** Moves the rival's line sideways when somebody is right in front or beside. */
function pickLine(car: Racer, dt: number): void {
  const escape = dodgeDanger(car);
  let push = 0;
  for (const other of state.racers) {
    if (other === car) continue;
    const ahead = other.progress - car.progress;
    const side = car.offset - other.offset;
    if (ahead < -3 || ahead > 14 || Math.abs(side) > CAR_GAP) continue;
    push += (side >= 0 ? 1 : -1) * (CAR_GAP - Math.abs(side));
  }
  const wanted = escape ?? (push === 0 ? car.lane : car.offset + push * 2);
  car.line += (clamp(wanted, -WALL + 3, WALL - 3) - car.line) * damp(escape !== null || push !== 0 ? 4 : 0.7, dt);
}

const DECIDES = 45; // metres before a fork where a rival makes up its mind
const MISSED = 32; // metres after a fork where it is too late to turn

/** Once per fork a rival decides whether to risk the shortcut. */
function pickRoute(car: Racer, dt: number): void {
  // Pushed onto a shortcut: stay on it. Pushed past its entrance: forget it, otherwise the car would press against the edge of the road.
  if (car.route) car.detour = car.route;
  else if (car.detour && (!onRoute(car.progress + DECIDES, car.detour) || onRoute(car.progress - MISSED, car.detour))) car.detour = 0;
  if (car.finished) return;
  for (let i = 1; i < routeCount(); i++) {
    const before = routeInfo(i).from - (((car.progress % TRACK_LENGTH) + TRACK_LENGTH) % TRACK_LENGTH);
    const step = car.speed * dt;
    if (before <= DECIDES && before > DECIDES - step && Math.random() < routeInfo(i).lure) car.detour = i;
  }
}

/** Steers to a point ahead on the rival's own line, using the same physics as the player. */
export function steerRival(car: Racer, dt: number): DriveInput {
  pickLine(car, dt);
  pickRoute(car, dt);
  const at = car.progress + 9 + car.speed * 0.3;
  const p = pointAt(at, car.detour);
  const narrow = car.detour > 0 && onRoute(at, car.detour);
  const line = narrow ? clamp(car.line, -1, 1) : car.line;
  const target = Math.atan2(-(p.z + p.tx * line - car.z), p.x - p.tz * line - car.x);
  const steer = clamp(-angleDelta(car.heading, target) * 4, -1, 1);
  // Swapped controls: after about a second the rival gets used to them.
  return { steer: car.confused > 0 && car.confused < 1 ? -steer : steer, throttle: 1 };
}
