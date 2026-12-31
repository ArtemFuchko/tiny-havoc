import { angleDelta, clamp, damp } from '../core/math';
import { pace } from '../core/pace';
import { state } from '../core/state';
import type { DriveInput, Racer } from '../core/types';
import { edgesAt, wallAt, WALL_WAY } from '../maps/curls';
import { PRESS, isLow, plateOver } from '../maps/press';
import { onRoute, pointAt, routeCount, routeInfo, TRACK_LENGTH, plan } from '../maps/track';
import { activeHazards, gapTo } from '../weapons/hazards';
import { isComet, nearestAhead } from '../weapons/abilities';
import { flying } from '../weapons/projectiles';
import { freeRoad, inside, onHisHeels } from './chase';
import { besideTricks, ontoTrick } from './jungle';

const lapOf = (metres: number): number => ((metres % TRACK_LENGTH) + TRACK_LENGTH) % TRACK_LENGTH;
const CLIMBERS = 0.42; // share of them, roughly
const CAR_GAP = 3.4; // sideways room a rival wants when passing

/** The same rival always decides the same way about the same danger. */
const notices = (car: Racer, x: number): boolean => Math.abs(Math.sin(x * 12.9898 + car.lane * 78.233) * 43758.5453) % 1 < state.rivals.notices;

/** Where to go to miss oil, mines and strike marks ahead; null when the road is clear. */
function dodgeDanger(car: Racer): number | null {
  for (const h of activeHazards()) {
    const gap = gapTo(h, car);
    if (h.owner === car || h.hunting > 0 || gap < 0 || gap > 48 * pace.now || !notices(car, h.progress)) continue;
    if (Math.abs(car.line - h.offset) < h.across + 1.6) return h.offset + (h.offset > 0 ? -1 : 1) * (h.across + 2.4);
  }
  for (const s of flying()) {
    if (s.kind !== 'mine' || s.owner === car || !notices(car, s.x)) continue;
    const dx = s.x - car.x;
    const dz = s.z - car.z;
    const ahead = dx * Math.cos(car.heading) - dz * Math.sin(car.heading);
    const side = dx * Math.sin(car.heading) + dz * Math.cos(car.heading);
    if (ahead > 0 && ahead < 36 * pace.now && Math.abs(side) < 3.4) return car.offset - Math.sign(side || 1) * 4;
  }
  return null;
}

const SEES = 1.6; // seconds before the scrap press in which a rival looks at the plates
/** The line between the plates, when the one on its own side will be down as it gets there. */
function besidePlates(car: Racer): number | null {
  for (const { at } of plan.presses ?? []) {
    const far = at - lapOf(car.progress);
    if (car.route || far < -PRESS.long || far > SEES * car.top) continue;
    const side = plateOver(car.line, 1.6);
    if (!side || !notices(car, at + Math.floor(car.progress / TRACK_LENGTH))) return null;
    const when = state.elapsed + far / Math.max(20, car.speed);
    return [-0.16, 0, 0.16].some((d) => isLow(side, when + d)) ? side * (PRESS.aside - PRESS.half - 2.6) : null;
  }
  return null;
}

/** Some rivals like to drive on walls. Whoever does it once does it on the whole wall. */
function upTheWall(car: Racer): number | null {
  for (const side of [-1, 1]) {
    if (wallAt(car.progress + 20, side) < 0.6 || Math.abs(Math.sin(car.lane * 57.3 + car.top * 91 + side * 11 + Math.floor(car.progress / 900) * 7.7)) > CLIMBERS) continue;
    return side * (routeInfo(0).half + WALL_WAY.reach * (0.25 + 0.4 * Math.abs(Math.sin(car.lane * 31))));
  }
  return null;
}

/** Moves the rival's line sideways when somebody is right in front or beside. */
function pickLine(car: Racer, dt: number): void {
  const prey = isComet(car) ? nearestAhead(car, 26) : undefined; // Speedster hits with its nose
  if (prey) {
    car.line += (prey.offset - car.line) * damp(9, dt);
    return;
  }
  const escape = besidePlates(car) ?? besideTricks(car, notices) ?? dodgeDanger(car);
  let push = 0;
  for (const other of state.racers) {
    if (other === car) continue;
    const ahead = other.progress - car.progress;
    const side = car.offset - other.offset;
    if (ahead < -3 || ahead > 14 || Math.abs(side) > CAR_GAP) continue;
    push += (side >= 0 ? 1 : -1) * (CAR_GAP - Math.abs(side));
  }
  const bend = car.hunter || car.eager ? inside(car) : { line: 0, strong: 0 };
  const own = car.lane + (bend.line - car.lane) * bend.strong;
  const wanted = escape ?? (push === 0 ? ontoTrick(car) ?? (bend.strong < 0.25 ? onHisHeels(car) : null) ?? (car.eager ? null : upTheWall(car)) ?? own : car.offset + push * 2);
  const [low, high] = [0, 14 + car.speed * 0.5].map((ahead) => edgesAt(car.progress + ahead)).reduce(([a, b], [c, d]) => [Math.max(a, c), Math.min(b, d)] as const);
  car.line += (clamp(wanted, low + 3, high - 3) - car.line) * damp(escape !== null || push !== 0 ? 4 : car.hunter || car.eager ? 1.5 : 0.7, dt);
}

const DECIDES = 45; // metres before a fork where a rival makes up its mind
const MISSED = 32; // metres after a fork where it is too late to turn

/** Once per fork a rival decides whether to risk the shortcut. */
function pickRoute(car: Racer, dt: number): void {
  // Pushed onto a shortcut: stay on it. Pushed past its entrance: forget it, otherwise the car would press against the edge of the road.
  // Right behind a fork both roads lie on each other: whoever wants to stay on the main road just bends off.
  if (car.route && (car.detour === car.route || lapOf(car.progress) > routeInfo(car.route).own.from)) car.detour = car.route;
  else if (car.detour && (!onRoute(car.progress + DECIDES, car.detour) || onRoute(car.progress - MISSED, car.detour))) car.detour = 0;
  if (car.finished) return;
  for (let i = 1; i < routeCount(); i++) {
    const before = routeInfo(i).from - lapOf(car.progress);
    const step = car.speed * dt;
    if (before <= DECIDES && before > DECIDES - step ) {
      if (car.hunter) car.detour = freeRoad(car, i);
      else if (Math.random() < routeInfo(i).lure) car.detour = i;
    }
  }
}

/** Steers to a point ahead on the car's own line. */
function aim(car: Racer): DriveInput {
  const at = car.progress + 9 + car.speed * 0.3;
  const p = pointAt(at, car.detour);
  const narrow = car.detour > 0 && onRoute(at, car.detour);
  const line = narrow ? clamp(car.line, -1, 1) : car.line;
  const target = Math.atan2(-(p.z + p.tx * line - car.z), p.x - p.tz * line - car.x);
  return { steer: clamp(-angleDelta(car.heading, target) * 4, -1, 1), throttle: 1 };
}

/** Alone on the road, along `line`; at a fork it takes one of the two roads as it likes. */
export function steerAlone(car: Racer, line: number, dt: number): DriveInput {
  const [low, high] = edgesAt(car.progress + 9 + car.speed * 0.3);
  car.line += (clamp(line, low + 2.4, high - 2.4) - car.line) * damp(2, dt);
  pickRoute(car, dt);
  return aim(car);
}

/** Uses the same physics as the player. */
export function steerRival(car: Racer, dt: number): DriveInput {
  pickLine(car, dt);
  pickRoute(car, dt);
  const { steer, throttle } = aim(car);
  // Swapped controls: after about a second the rival gets used to them.
  return { steer: car.confused > 0 && car.confused < 1 ? -steer : steer, throttle };
}
