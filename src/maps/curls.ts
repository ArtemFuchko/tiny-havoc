import { Vector3 } from 'three';
import { clamp } from '../core/math';
import type { TrackPlan } from './plan';
import { TRACK_LENGTH, plan, pointAt, routeInfo } from './track';

// The shape of dead loops and of walls to drive on. What the race makes of them is in `stunts`.
/** `drift` is the road a loop takes on the flat map, `lead` the way in and out, `apart` keeps these two side by side. */
export const RING = { radius: 20, drift: 60, lead: 50, half: 8, apart: 19 };
/** A wall begins `foot` metres inside the edge of the road and goes up in a bend; `reach` is how far up it a car can get. */
export const WALL_WAY = { foot: 2, radius: 10, steep: 1.4, rise: 34, reach: 20 };
const STEPS = 160;
const NEAR = 24; // metres around a loop or a wall where flat places are still checked
const UP = new Vector3(0, 1, 0);

/** A place on the ground: point, forward, up, to the right. */
export interface Frame { p: Vector3; t: Vector3; u: Vector3; s: Vector3 }
export interface Loop { from: number; to: number; side: number; long: number; frames: Frame[] } // `long` is how much longer the way through it is than on the flat map

const smooth = (k: number): number => { const t = clamp(k, 0, 1); return t * t * (3 - 2 * t); };
const lap = (metres: number): number => ((metres % TRACK_LENGTH) + TRACK_LENGTH) % TRACK_LENGTH;
const flatFrame = (metres: number): Frame => {
  const { x, y, z, tx, tz } = pointAt(metres);
  const t = new Vector3(tx, 0, tz).normalize();
  return { p: new Vector3(x, y, z), t, u: UP.clone(), s: new Vector3(-t.z, 0, t.x) };
};

function buildLoop(at: number, side: number, radius: number): Loop {
  const { drift } = RING;
  const middle = flatFrame(at);
  const wide = radius + drift / 4;
  const place = (k: number): Vector3 => middle.p.clone()
    .addScaledVector(middle.t, drift * (k - 0.5) + wide * Math.sin(k * Math.PI * 2))
    .addScaledVector(middle.s, side * RING.apart * (smooth(k) - 0.5))
    .addScaledVector(UP, radius * (1 - Math.cos(k * Math.PI * 2)));
  // Even steps along the real way, so cars keep their speed all around.
  const FINE = 2000;
  const way = [0];
  for (let i = 1, last = place(0); i <= FINE; i++) {
    const next = place(i / FINE);
    way.push((way[i - 1] as number) + next.distanceTo(last));
    last = next;
  }
  const length = way[FINE] as number;
  let i = 0;
  const frames = Array.from({ length: STEPS + 1 }, (_, n): Frame => {
    while (i < FINE && (way[i] as number) < (length * n) / STEPS) i++;
    const t = place(i / FINE + 1e-4).sub(place(i / FINE - 1e-4)).normalize();
    const s = middle.s.clone().addScaledVector(t, -middle.s.dot(t)).normalize();
    return { p: place(i / FINE), t, u: new Vector3().crossVectors(s, t), s };
  });
  return { from: at - drift / 2, to: at + drift / 2, side, long: length / drift, frames };
}

let known: TrackPlan | null = null;
let loops: Loop[] = [];
let zones: { from: number; to: number }[] = [];
/** The map can change at any time, so the loops are made when somebody asks for them. */
export function shapes(): readonly Loop[] {
  if (known === plan) return loops;
  known = plan;
  loops = (plan.loops ?? []).map(({ at, side = 1, radius = RING.radius }) => buildLoop(at, side, radius));
  zones = [...loops.map(({ from, to }) => ({ from: from - RING.lead, to: to + RING.lead })), ...(plan.walls ?? [])];
  return loops;
}

/** Is there a loop or a wall near this place? Everywhere else the flat place is the real one. */
export function curled(metres: number, route = 0): boolean {
  shapes();
  if (route || !zones.length) return false;
  const m = lap(metres);
  return zones.some(({ from, to }) => m > from - NEAR && m < to + NEAR);
}

/** How many real metres one metre of the flat map is here: more than one inside a loop. */
export function stretchAt(metres: number, route = 0): number {
  if (route || !shapes().length) return 1;
  const m = lap(metres);
  return loops.find(({ from, to }) => m > from && m < to)?.long ?? 1;
}

/** How much of a wall stands here, 0 to 1. `side` is 1 on the right. */
export function wallAt(metres: number, side: number): number {
  const m = lap(metres);
  const wall = plan.walls?.find((w) => w.side === side && m > w.from && m < w.to);
  return wall ? smooth((m - wall.from) / WALL_WAY.rise) * smooth((wall.to - m) / WALL_WAY.rise) : 0;
}

/** How narrow the road is because of a loop, 0 to 1. */
export function squeezeAt(metres: number): number {
  const m = lap(metres);
  return shapes().reduce((most, { from, to }) => Math.max(most, m < from ? smooth((m - from) / RING.lead + 1) : m > to ? smooth(1 - (m - to) / RING.lead) : 1), 0);
}

/** How far aside a loop moves the road at the ground, to either side. */
export const shiftAt = (metres: number): number => (RING.apart / 2) * squeezeAt(metres);

/** Half width of the main road without its walls, for the middle of a car. */
export const mainHalf = (metres: number): number => {
  const { half } = routeInfo(0);
  return half + (RING.half - half) * squeezeAt(metres);
};

/** How far to the left (negative) and to the right the middle of a car can get. */
export function edgesAt(metres: number, route = 0): readonly [left: number, right: number] {
  if (route || !curled(metres)) return [-routeInfo(route).half, routeInfo(route).half];
  const half = mainHalf(metres);
  return [-half - wallAt(metres, -1) * WALL_WAY.reach, half + wallAt(metres, 1) * WALL_WAY.reach];
}

/** How steep the ground is on a wall, in radians, positive on the right. */
export function tiltAt(metres: number, offset: number, route = 0): number {
  if (route || !plan.walls || !offset) return 0;
  const side = Math.sign(offset);
  const share = wallAt(metres, side);
  return share ? side * clamp((Math.abs(offset) - mainHalf(metres) + WALL_WAY.foot) / WALL_WAY.radius, 0, share * WALL_WAY.steep) : 0;
}

/** The middle of the road, through loops. */
function middleAt(metres: number): Frame {
  const m = lap(metres);
  const frame = flatFrame(metres);
  for (const { from, to, side, frames } of shapes()) {
    if (m > from && m < to) {
      const f = ((m - from) / (to - from)) * STEPS;
      const [a, b] = [frames[Math.floor(f)], frames[Math.min(STEPS, Math.floor(f) + 1)]] as [Frame, Frame];
      const mix = (key: keyof Frame): Vector3 => a[key].clone().lerp(b[key], f - Math.floor(f));
      return { p: mix('p'), t: mix('t').normalize(), u: mix('u').normalize(), s: mix('s').normalize() };
    }
    if (m <= from - RING.lead || m >= to + RING.lead) continue;
    // In front of a loop the road goes aside, behind it comes back.
    const near = m <= from ? (m - from) / RING.lead + 1 : 1 - (m - to) / RING.lead;
    frame.p.addScaledVector(frame.s, (m <= from ? -side : side) * (RING.apart / 2) * smooth(near));
    frame.t.addScaledVector(frame.s, (-side * RING.apart * 3 * near * (1 - near)) / RING.lead).normalize();
    frame.s.set(-frame.t.z, 0, frame.t.x);
  }
  return frame;
}

/** The ground at one place of the main road: where it is and how it lies. */
export function groundAt(metres: number, offset: number): Frame {
  const { p, t, u, s } = middleAt(metres);
  const tilt = tiltAt(metres, offset);
  if (!tilt) return { p: p.addScaledVector(s, offset).addScaledVector(u, pointAt(metres).bank * offset), t, u, s };
  const side = Math.sign(offset);
  const foot = mainHalf(metres) - WALL_WAY.foot;
  const lean = Math.abs(tilt);
  const straight = Math.abs(offset) - foot - lean * WALL_WAY.radius;
  const [c, d] = [Math.cos(lean), Math.sin(lean)];
  p.addScaledVector(s, side * (foot + WALL_WAY.radius * d + straight * c)).addScaledVector(u, WALL_WAY.radius * (1 - c) + straight * d);
  return { p, t, u: u.clone().multiplyScalar(c).addScaledVector(s, -side * d), s: s.clone().multiplyScalar(c).addScaledVector(u, side * d) };
}
