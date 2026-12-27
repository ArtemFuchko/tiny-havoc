import { loopSides } from '../curls';
import { RING, shapes } from '../rings';
import { TRACK_LENGTH, pointAt, raisedAt, routeCount, routeInfo, type TrackSample } from '../track';
import { Near } from './near';

// Which roads lie on the ground and where they touch: the main one and the ways that leave it.
export const LIP = 1.4; // a road goes on this much beyond the middle of the outermost car
export interface GroundRoad { route: number; from: number; to: number; scale: number } // metres of the race; `scale` of them are one metre on the ground
export interface Mark { p: TrackSample; metres: number; route: number }

let main = new Near<Mark>();
let lanes = new Near<Mark>();
let all = new Near<Mark>(); // also the level ground under spirals and bridges
let air: { x: number; z: number; wide: number; low: number }[] = []; // under spirals and bridges: how low they hang there

const LEVEL = 1.2; // metres over the ground where a bridge begins
const SUNK = 0.5; // metres under it where a tunnel does
const CUTTING = 9; // so deep its road is still open to the sky
export interface Part { from: number; to: number }
/** The part of a way that is further than `level` metres from the ground. */
export function awayPart(route: number, level: number): Part {
  const { own, scale } = routeInfo(route);
  let { from, to } = own;
  while (from < to && Math.abs(raisedAt(from, route)) < level) from += scale;
  while (to > from && Math.abs(raisedAt(to, route)) < level) to -= scale;
  return { from, to };
}
/** The part of a bridge that has no ground under it. */
export const bridgePart = (route: number): Part | null => (routeInfo(route).rise > 0 ? awayPart(route, LEVEL) : null);
/** The part of a tunnel that lies in the ground, first in a cutting, then under a roof. */
export const tunnelPart = (route: number): Part | null => (routeInfo(route).rise < 0 ? awayPart(route, SUNK) : null);

/** A spiral is a road on the ground only behind the place where it comes down, a bridge or a tunnel in front of it and behind it. */
export function groundRoads(): GroundRoad[] {
  return Array.from({ length: routeCount() }, (_, route) => {
    const { from, to, scale } = routeInfo(route);
    const spiral = shapes().find((shape) => shape.route === route && shape.kind === 'spiral');
    const bridge = route ? bridgePart(route) ?? tunnelPart(route) : null;
    const whole = { route, from: spiral ? spiral.to - 18 * scale : from, to: route ? to : TRACK_LENGTH, scale };
    return bridge ? [{ ...whole, to: bridge.from }, { ...whole, from: bridge.to }] : [whole];
  }).flat();
}

/** Measures all roads anew. */
export function measureRoads(): void {
  [main, lanes, all, air] = [new Near(), new Near(), new Near(), []];
  for (const { route, kind, frames, from, to } of shapes()) if (kind === 'spiral') {
    const { half, scale } = routeInfo(route);
    const wide = half + LIP + 2;
    frames.forEach(({ p, s }, i) => i % 2 || air.push({ x: p.x, z: p.z, wide: 3 + wide * Math.hypot(s.x, s.z), low: p.y - Math.abs(s.y) * wide - pointAt(from).y }));
    for (let metres = from + 20 * scale; metres < to; metres += 5 * scale) mark(metres, route, all);
  }
  for (let route = 1; route < routeCount(); route++) {
    const bridge = bridgePart(route) ?? tunnelPart(route);
    const { half, scale } = routeInfo(route);
    if (bridge) for (let metres = bridge.from; metres < bridge.to; metres += 4 * scale) {
      const p = pointAt(metres, route);
      const up = raisedAt(metres, route);
      if (up > 0) air.push({ x: p.x, z: p.z, wide: half + LIP + 3, low: up - 1.6 });
      all.add(p.x, p.z, { p: { ...p, y: p.y - up }, metres, route });
      if (up < 0 && up > -CUTTING) mark(metres, route, lanes);
    }
  }
  for (const { route, from, to, scale } of groundRoads()) for (let metres = from; metres < to; metres += 2.5 * scale) mark(metres, route, all, route ? lanes : main);
}
function mark(metres: number, route: number, ...lists: Near<Mark>[]): void {
  const flat = pointAt(metres, route);
  for (const aside of loopSides(metres, route)) {
    const p = aside ? { ...flat, x: flat.x - flat.tz * aside, z: flat.z + flat.tx * aside } : flat;
    for (const list of lists) list.add(p.x, p.z, { p, metres, route });
  }
}

/** The nearest place of any road. */
export const nearestRoad = (x: number, z: number): { what: Mark; far: number } | null => all.find(x, z);

const FAR = 60; // metres beyond which nobody asks for another road
/** How far a place is from the edge of the nearest other road, less than nothing on it, and how high that road lies. */
export function otherRoad(x: number, z: number, route: number): { gap: number; y: number } {
  const lane = lanes.find(x, z, FAR, (what) => what.route !== route);
  const best = lane ? { gap: lane.far - routeInfo(lane.what.route).half - LIP, y: lane.what.p.y } : { gap: Infinity, y: 0 };
  const road = route ? main.find(x, z, FAR) : null;
  const gap = road ? road.far - routeInfo(0).half - LIP : Infinity;
  return road && gap < best.gap ? { gap, y: road.what.p.y } : best;
}

/** Is there a spiral or a bridge so low over this place that something `high` metres tall would touch it? */
export const underSpiral = (x: number, z: number, high: number, room = 0): boolean => air.some((a) => a.low < high && Math.hypot(x - a.x, z - a.z) < a.wide + room);
/** Metres from the middle of the main road, as far as somebody cares. */
export const distanceToMain = (x: number, z: number): number => main.find(x, z, FAR)?.far ?? FAR;

/** Loops need their room to both sides. */
export const LOOP_ROOM = RING.apart / 2 + 24;
