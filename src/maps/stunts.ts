import { Matrix4, Quaternion, Vector3, type Object3D } from 'three';
import { groundAt, halfAt, onTake, shapes, stretchAt, curled, wallAt, WALL_WAY } from './curls';
import { smooth } from './rings';
import { onRoute, pointAt, routeInfo } from './track';

// The race itself knows only a flat road: how far along it, how far from its middle, how high above it. In a loop and on a wall
// a flat place is not the real one, so whatever is drawn (cars, shots, crates, smoke, the camera) asks `real` or `lift`.
const CLIMB = 0.74; // the camera follows a car up a wall only a part of the way
const UP = new Vector3(0, 1, 0);

export interface Flat { x: number; y: number; z: number }
/** Finds a flat place on the road again: metres, distance from the middle, height above the ground. */
function locate({ x, y, z }: Flat, near: number, route: number): { metres: number; offset: number; height: number; route: number } {
  if (route && !onRoute(near, route)) return locate({ x, y, z }, near, 0); // the camera is still on the road from which the car has just left
  const { scale } = routeInfo(route);
  let metres = near;
  let p = pointAt(metres, route);
  for (let i = 0; i < 3; i++) {
    metres += ((x - p.x) * p.tx + (z - p.z) * p.tz) * scale;
    p = pointAt(metres, route);
  }
  const offset = (z - p.z) * p.tx - (x - p.x) * p.tz;
  if (route && !onRoute(metres, route)) return locate({ x, y, z }, metres, 0);
  return { metres, offset, height: y - p.y - p.bank * offset, route };
}

/** Where the camera looks from: not as far up a wall as the car. */
function lower(metres: number, offset: number, route: number): number {
  const take = route ? onTake(metres, route) : { at: 0, share: 0 };
  if (!take) return offset;
  // Where a spiral leaves the wall the camera catches up with the car.
  const { at, share } = take;
  const main = route ? (metres - routeInfo(route).from) / routeInfo(route).scale + routeInfo(route).from : metres;
  const foot = halfAt(main) - WALL_WAY.foot;
  const aside = at + offset;
  const side = Math.sign(aside);
  return Math.abs(aside) > foot && wallAt(main, side) ? side * (foot + (Math.abs(aside) - foot) * (CLIMB + (1 - CLIMB) * smooth(share))) - at : offset;
}

/** The real place of something the race has put at a flat one. `metres` is roughly where on the road it is. */
export function real(flat: Flat, metres: number, route = 0, watching = false): Vector3 {
  if (!curled(metres, route)) return new Vector3(flat.x, flat.y, flat.z);
  const { metres: at, offset, height, route: way } = locate(flat, metres, route);
  const { p, u } = groundAt(at, watching ? lower(at, offset, way) : offset, way);
  return p.addScaledVector(u, height);
}

/** Turns directions of the flat race into real ones. */
export function twistAt(flat: Flat, metres: number, route = 0, watching = false): Quaternion {
  if (!curled(metres, route)) return new Quaternion();
  const { metres: at, offset, route: way } = locate(flat, metres, route);
  const { t, u, s } = groundAt(at, watching ? lower(at, offset, way) : offset, way);
  const { tx, tz } = pointAt(at, way);
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(t, u, s)).multiply(new Quaternion().setFromAxisAngle(UP, -Math.atan2(-tz, tx)));
}

/** Moves an object that stands at its flat place to the real one. */
export function lift(object: Object3D, metres: number, route = 0): void {
  if (!curled(metres, route)) return;
  const flat = object.position.clone();
  object.quaternion.premultiply(twistAt(flat, metres, route));
  object.position.copy(real(flat, metres, route));
}

/** Real place `up` metres above a car, a shot or anything else that knows where on the road it is. */
export const above = (it: Flat & { progress: number; route: number }, up = 0): Vector3 => real({ x: it.x, y: it.y + up, z: it.z }, it.progress, it.route);

/** Metres of the race for one real metre along a road: a loop takes more real ones, a shortcut is worth more of the race. */
export const paceAt = (metres: number, route = 0): number => routeInfo(route).scale / stretchAt(metres, route);

/** Metres of the flat map for a real distance along the road, forwards or backwards. */
export function flatWay(metres: number, distance: number, route = 0): number {
  if (!curled(metres, route) || !shapes().length) return distance;
  const STEP = 0.5;
  const side = Math.sign(distance);
  const { scale } = routeInfo(route);
  let way = 0;
  for (let left = Math.abs(distance); left > 0;) {
    const long = stretchAt(metres + (way + STEP / 2) * side * scale, route);
    way += Math.min(STEP, left / long);
    left -= STEP * long;
  }
  return way * side;
}

interface Mover { x: number; z: number; vx: number; vz: number }
/** One step forward on the flat map. In a loop it is shorter than the real one. */
export function advance(it: Mover, metres: number, route: number, dt: number): void {
  const long = stretchAt(metres, route);
  const { tx, tz } = long === 1 ? { tx: 0, tz: 0 } : pointAt(metres, route);
  const spare = (it.vx * tx + it.vz * tz) * (1 - 1 / long);
  it.x += (it.vx - tx * spare) * dt;
  it.z += (it.vz - tz * spare) * dt;
}

/** Real distance on the ground between two flat places next to each other. */
export function between(a: { x: number; z: number }, b: { x: number; z: number }, metres: number, route = 0): number {
  const [dx, dz] = [b.x - a.x, b.z - a.z];
  const long = stretchAt(metres, route);
  if (long === 1) return Math.hypot(dx, dz);
  const { tx, tz } = pointAt(metres, route);
  return Math.hypot((dx * tx + dz * tz) * long, dz * tx - dx * tz);
}
