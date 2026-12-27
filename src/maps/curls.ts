import { Vector3 } from 'three';
import { clamp } from '../core/math';
import { isPipe, pipeHalf, pipeTilt, rolled, rolledAt } from './pipes';
import { RING, SPIRAL, flatFrame, insideOf, knowWalls, lap, shapes, smooth, type Frame } from './rings';
import { plan, pointAt, routeInfo } from './track';

// The ground of a road that is not flat: dead loops, spirals and walls to drive on. What the race makes of them is in `stunts`.
export { shapes, type Frame } from './rings';
/** A wall is a bank, never upright: it begins `foot` metres inside the edge of the road and goes up in a wide bend until it is `steep` (radians). `rise` metres of road until it is fully there, `fall` where a spiral has left it;
 * `reach` is how far up it a car can get, `rest` the same behind that spiral. */
export const WALL_WAY = { foot: 2, radius: 22, steep: 0.8, rise: 75, fall: 36, reach: 20, rest: 3.5 };
const NEAR = 24; // metres around a loop or a wall where flat places are still checked

/** Is there a loop, a spiral or a wall near this place? Everywhere else the flat place is the real one. */
export function curled(metres: number, route = 0): boolean {
  const all = shapes();
  const m = lap(metres);
  if (isPipe(route)) return rolledAt(m, route) > 0;
  if (!all.length && !plan.walls) return false;
  const { scale, from } = routeInfo(route);
  const room = NEAR * scale;
  if (all.some((shape) => shape.route === route && m > (shape.kind === 'spiral' ? from : shape.from - shape.lead) - room && m < shape.to + shape.lead + room)) return true;
  return !route && !!plan.walls?.some((wall) => m > wall.from - NEAR && m < wall.to + NEAR);
}

/** How many real metres one metre of the flat map is here: more than one inside a loop. */
export function stretchAt(metres: number, route = 0): number {
  if (!shapes().length) return 1;
  const m = lap(metres);
  return shapes().find((shape) => shape.route === route && m > shape.from && m < shape.to)?.long ?? 1;
}

/** How much of a wall stands here, 0 to 1. `side` is 1 on the right. */
export function wallAt(metres: number, side: number): number {
  const m = lap(metres);
  const wall = plan.walls?.find((w) => w.side === side && m > w.from && m < w.to);
  return wall ? smooth((m - wall.from) / WALL_WAY.rise) * smooth((wall.to - m) / (wall.cut === undefined ? WALL_WAY.rise : WALL_WAY.fall)) : 0;
}

/** How far up the wall a car can get here. */
export function reachAt(metres: number, side: number): number {
  const m = lap(metres);
  const cut = plan.walls?.some((w) => w.side === side && w.cut !== undefined && m > w.cut && m < w.to);
  return wallAt(metres, side) * (cut ? WALL_WAY.rest : WALL_WAY.reach);
}

/** How narrow the road is because of a loop, 0 to 1. A loop with a road of its own takes nothing away from the main one. */
export function squeezeAt(metres: number, route = 0): number {
  const m = lap(metres);
  return shapes().reduce((most, { kind, from, to, lead, route: own }) => (kind !== 'loop' || own !== route ? most : Math.max(most, m < from ? smooth((m - from) / lead + 1) : m > to ? smooth(1 - (m - to) / lead) : 1)), 0);
}

/** How far aside a loop moves the road at the ground, to either side. */
export const shiftAt = (metres: number, route = 0): number => (RING.apart / 2) * squeezeAt(metres, route);

/** Where the road in front of a loop, under it and behind it really lies on the ground: metres aside of the flat map. */
export function loopSides(metres: number, route = 0): readonly number[] {
  const m = lap(metres);
  const near = shapes().find((shape) => shape.kind === 'loop' && shape.route === route && m > shape.from - shape.lead && m < shape.to + shape.lead);
  if (!near) return [0];
  const aside = near.side * shiftAt(metres, route);
  return m < near.from ? [-aside] : m > near.to ? [aside] : [-aside, aside];
}

/** Half width of a road without its walls, for the middle of a car. */
export const halfAt = (metres: number, route = 0): number => {
  const { half } = routeInfo(route);
  return isPipe(route) ? pipeHalf(lap(metres), route) : route ? half : half + (RING.half - half) * squeezeAt(metres);
};

/** Where a spiral still lies on the wall of the main road: how far from the middle of that road, and how far it has come, 0 to 1. */
export function onTake(metres: number, route: number): { at: number; share: number } | null {
  const way = plan.shortcuts[route - 1];
  if (way?.kind !== 'spiral') return null;
  const { from, scale } = routeInfo(route);
  const share = (lap(metres) - from) / scale / SPIRAL.take;
  return share >= 0 && share < 1 ? { at: (way.side ?? 1) * (way.wall ?? 0), share } : null;
}

const FLARE = 5; // metres a spiral is wider at its beginning, towards the road, so nobody who is still on his way up is pushed aside
/** How far to the left (negative) and to the right the middle of a car can get. */
export function edgesAt(metres: number, route = 0): readonly [left: number, right: number] {
  if (route) {
    const half = halfAt(metres, route);
    const take = onTake(metres, route);
    const flare = take ? FLARE * (1 - smooth(take.share)) : 0;
    return [-half - (take && take.at > 0 ? flare : 0), half + (take && take.at < 0 ? flare : 0)];
  }
  if (!curled(metres)) return [-routeInfo(0).half, routeInfo(0).half];
  const half = halfAt(metres);
  return [-half - reachAt(metres, -1), half + reachAt(metres, 1)];
}

/** How steep the ground is on a wall, in radians, positive on the right. */
export function tiltAt(metres: number, offset: number, route = 0): number {
  if (isPipe(route)) return pipeTilt(lap(metres), offset, route);
  if (route || !plan.walls || !offset) return 0;
  const side = Math.sign(offset);
  const share = wallAt(metres, side);
  return share ? side * clamp((Math.abs(offset) - halfAt(metres) + WALL_WAY.foot) / WALL_WAY.radius, 0, share * WALL_WAY.steep) : 0;
}

/** The middle of a road, through loops and spirals. */
function middleAt(metres: number, route: number): Frame {
  const m = lap(metres);
  const frame = flatFrame(metres, route);
  for (const shape of shapes()) {
    const { kind, from, to, side, lead } = shape;
    if (shape.route !== route) continue;
    if (m > from && m < to) return insideOf(shape, m);
    if (kind !== 'loop' || m <= from - lead || m >= to + lead) continue;
    // In front of a loop the road goes aside, behind it comes back.
    const near = m <= from ? (m - from) / lead + 1 : 1 - (m - to) / lead;
    frame.p.addScaledVector(frame.s, (m <= from ? -side : side) * (RING.apart / 2) * smooth(near));
    frame.t.addScaledVector(frame.s, (-side * RING.apart * 3 * near * (1 - near) * routeInfo(route).scale) / lead).normalize();
    frame.s.set(-frame.t.z, 0, frame.t.x);
  }
  return frame;
}

/** Where a car at `offset` on a wall is, seen from the middle of the road: metres aside and up, and how much it leans. */
function onWall(metres: number, offset: number): { lean: number; aside: number; up: number } {
  const lean = Math.abs(tiltAt(metres, offset));
  const foot = halfAt(metres) - WALL_WAY.foot;
  const straight = Math.abs(offset) - foot - lean * WALL_WAY.radius;
  const [c, d] = [Math.cos(lean), Math.sin(lean)];
  return { lean, aside: foot + WALL_WAY.radius * d + straight * c, up: WALL_WAY.radius * (1 - c) + straight * d };
}
knowWalls((metres, offset) => {
  const { lean, aside, up } = onWall(metres, offset);
  return { lean, aside: aside - Math.abs(offset), up };
});

const leaning = (u: Vector3, s: Vector3, angle: number): Pick<Frame, 'u' | 's'> => {
  const [c, d] = [Math.cos(angle), Math.sin(angle)];
  return { u: u.clone().multiplyScalar(c).addScaledVector(s, -d), s: s.clone().multiplyScalar(c).addScaledVector(u, d) };
};

/** A spiral begins on the wall of the main road; behind it the bend of that wall slowly gets flat. */
function onSpiral(metres: number, offset: number, route: number): Frame | null {
  const spiral = shapes().find((shape) => shape.route === route && shape.kind === 'spiral');
  if (!spiral) return null;
  const { from, scale } = routeInfo(route);
  const { side, wall = 0 } = plan.shortcuts[route - 1] as { side?: 1 | -1; wall?: number };
  const flat = (lap(metres) - from) / scale;
  const at = (side ?? 1) * wall;
  if (flat < SPIRAL.take) return groundAt(from + flat, at + offset);
  if (flat > SPIRAL.take + SPIRAL.melt) return null;
  const [here, middle] = [onWall(from + SPIRAL.take, at + offset), onWall(from + SPIRAL.take, at)];
  const { p, t, u, s } = insideOf(spiral, metres);
  const bent = 1 - smooth((flat - SPIRAL.take) / SPIRAL.melt);
  const [dx, dy] = [(here.aside - middle.aside) * (side ?? 1), here.up - middle.up];
  const [c, d] = [Math.cos(middle.lean), Math.sin(middle.lean) * (side ?? 1)];
  p.addScaledVector(s, offset + (dx * c + dy * d - offset) * bent).addScaledVector(u, (dy * c - dx * d) * bent);
  return { p, t, ...leaning(u, s, (here.lean - middle.lean) * (side ?? 1) * bent) };
}

/** The ground at one place of a road: where it is and how it lies. */
export function groundAt(metres: number, offset: number, route = 0): Frame {
  const spiral = route ? onSpiral(metres, offset, route) : null;
  if (spiral) return spiral;
  const { p, t, u, s } = middleAt(metres, route);
  if (isPipe(route)) return rolled({ p: p.addScaledVector(u, pointAt(metres, route).bank * offset), t, u, s }, offset, lap(metres), route);
  const tilt = tiltAt(metres, offset, route);
  if (!tilt) return { p: p.addScaledVector(s, offset).addScaledVector(u, pointAt(metres, route).bank * offset), t, u, s };
  const { aside, up } = onWall(metres, offset);
  p.addScaledVector(s, Math.sign(offset) * aside).addScaledVector(u, up);
  return { p, t, ...leaning(u, s, tilt) };
}
