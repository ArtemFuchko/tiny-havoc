import { laneEdge } from './forks';
import { beside } from './sweep';
import { RAIL, pointAt, routeCount, routeInfo } from './track';

// Where barriers have to open, because another road goes through.
const LEVEL = 3; // roads further apart in height pass over each other

function distanceTo(route: number, from: number, to: number, at: { x: number; y: number; z: number }): number {
  let best = Infinity;
  for (let metres = from; metres <= to; metres += 1) {
    const p = pointAt(metres, route);
    if (Math.abs(p.y - at.y) < LEVEL) best = Math.min(best, (p.x - at.x) ** 2 + (p.z - at.z) ** 2);
  }
  return Math.sqrt(best);
}

/** Does a shortcut cover this place beside the main road? `line` is the distance from its middle, `room` widens the shortcut. */
export function crossed(metres: number, line: number, room: number): boolean {
  const at = beside(pointAt(metres), line);
  for (let i = 1; i < routeCount(); i++) {
    const { from, to, half } = routeInfo(i);
    if (metres > from - 30 && metres < to + 30 && distanceTo(i, from, to, at) < laneEdge(half) + room) return true;
  }
  return false;
}

/** Does this place beside a shortcut lie on the main road? */
export function onMainRoad(metres: number, route: number, line: number, room = 0): boolean {
  const { from, to } = routeInfo(route);
  return distanceTo(0, from - 40, to + 40, beside(pointAt(metres, route), line)) < RAIL + room;
}

/** Part of a shortcut that is so far from the main road that something `room` metres wide to each side fits around it. */
export function freePart(route: number, room: number): { from: number; to: number } {
  let { from, to } = routeInfo(route);
  while (from < to && onMainRoad(from, route, 0, room)) from++;
  while (to > from && onMainRoad(to, route, 0, room)) to--;
  return { from, to };
}
