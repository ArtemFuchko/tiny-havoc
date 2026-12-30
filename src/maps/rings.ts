import { Vector3 } from 'three';
import { clamp } from '../core/math';
import type { Shortcut, TrackPlan } from './plan';
import { TRACK_LENGTH, plan, pointAt, routeInfo } from './track';

// The shape of dead loops and spirals: a way in the air for a straight piece of the flat map. A loop belongs to the main road or has a road of its own,
// a spiral always has one: it takes over cars from high up a wall, carries them over the road upside down and sets them down on the other side.
/** `drift` is the road a loop takes on the flat map, `lead` the way in and out (`own` on a road of its own), `apart` keeps these two side by side with a gap between their bumpers. */
export const RING = { radius: 20, drift: 60, lead: 50, own: 82, half: 8, apart: 28 };
/** `take` metres it still lies on the wall, then it turns over in `long` metres, `radius` around its own middle; `melt` metres until the bend of the wall is flat. */
export const SPIRAL = { take: 42, long: 165, radius: 15, melt: 16 };
const STEPS = 160;
const EDGE = 11.4; // from the middle of a spiral to the outside of its bumper
const UP = new Vector3(0, 1, 0);

/** A place on the ground: point, forward, up, to the right. */
export interface Frame { p: Vector3; t: Vector3; u: Vector3; s: Vector3 }
/** `from` and `to` in metres of the race, `lead` too; `long` is how much longer the way through it is than on the flat map. */
export interface Shape { route: number; kind: 'loop' | 'spiral'; from: number; to: number; lead: number; side: number; long: number; frames: Frame[] }

export const smooth = (k: number): number => { const t = clamp(k, 0, 1); return t * t * (3 - 2 * t); };
export const lap = (metres: number): number => ((metres % TRACK_LENGTH) + TRACK_LENGTH) % TRACK_LENGTH;
export function flatFrame(metres: number, route = 0): Frame {
  const { x, y, z, tx, tz } = pointAt(metres, route);
  const t = new Vector3(tx, 0, tz).normalize();
  return { p: new Vector3(x, y, z), t, u: UP.clone(), s: new Vector3(-t.z, 0, t.x) };
}

/** Even steps along the real way, so cars keep their speed all the way. `right` tells which way is to the right of a car, roughly. */
function follow(place: (k: number) => Vector3, right: (k: number) => Vector3): { frames: Frame[]; length: number } {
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
    const s = right(i / FINE);
    s.addScaledVector(t, -s.dot(t)).normalize();
    return { p: place(i / FINE), t, u: new Vector3().crossVectors(s, t), s };
  });
  return { frames, length };
}

function buildLoop(at: number, side: number, radius: number, route: number): Shape {
  const { drift } = RING;
  const { scale } = routeInfo(route);
  const middle = flatFrame(at, route);
  const wide = radius + drift / 4;
  const place = (k: number): Vector3 => middle.p.clone()
    .addScaledVector(middle.t, drift * (k - 0.5) + wide * Math.sin(k * Math.PI * 2))
    .addScaledVector(middle.s, side * RING.apart * (smooth(k) - 0.5))
    .addScaledVector(UP, radius * (1 - Math.cos(k * Math.PI * 2)));
  const { frames, length } = follow(place, () => middle.s.clone());
  const [from, to] = [at - (drift / 2) * scale, at + (drift / 2) * scale];
  // As long as a car can still choose between two roads, both lie where the race thinks they do: only then the way in goes aside.
  const { own } = routeInfo(route);
  const lead = route ? Math.min(RING.own * scale, from - own.from, own.to - to) : RING.lead * scale;
  return { route, kind: 'loop', from, to, lead, side, long: length / drift, frames };
}

/** `lean`, `aside` and `up` say how the wall lies where the spiral leaves it, seen from the middle of its own road. */
function buildSpiral(route: number, side: number, { lean, aside, up }: { lean: number; aside: number; up: number }): Shape {
  const { from, scale } = routeInfo(route);
  const { take, long, radius } = SPIRAL;
  const angle = (k: number): number => lean + (Math.PI * 2 - lean) * smooth(k) ** 0.85;
  // The middle of the turn wanders from beside the wall to where the road goes on.
  const [low, near] = [up + radius * Math.cos(lean), side * aside - radius * Math.sin(lean)];
  const base = (k: number): Frame => flatFrame(from + (take + long * k) * scale, route);
  const place = (k: number): Vector3 => {
    const { p, s } = base(k);
    const [a, m] = [angle(clamp(k, 0, 1)), smooth(k)];
    const high = low + (radius - low) * m - radius * Math.cos(a);
    // On the way down its lower edge must not dig into the ground.
    const lack = a > Math.PI ? Math.abs(Math.sin(a)) * EDGE - high : -9;
    return p.addScaledVector(s, side * (near * (1 - m) + radius * Math.sin(a))).addScaledVector(UP, high + (lack + Math.sqrt(lack * lack + 0.6)) / 2 - 0.39 * smooth((k - 0.9) * 10));
  };
  const right = (k: number): Vector3 => { const a = angle(k); return base(k).s.multiplyScalar(Math.cos(a)).addScaledVector(UP, side * Math.sin(a)); };
  const { frames, length } = follow(place, right);
  return { route, kind: 'spiral', from: from + take * scale, to: from + (take + long) * scale, lead: 0, side, long: length / long, frames };
}

let known: TrackPlan | null = null;
let all: Shape[] = [];
/** How a wall lies `offset` metres from the middle of the main road: given by `curls`, because walls are its thing. */
let wallLies: (metres: number, offset: number) => { lean: number; aside: number; up: number } = () => ({ lean: 0, aside: 0, up: 0 });
export const knowWalls = (how: typeof wallLies): void => void (wallLies = how);

/** The map can change at any time, so they are made when somebody asks for them. */
export function shapes(): readonly Shape[] {
  if (known === plan) return all;
  known = plan;
  all = (plan.loops ?? []).map(({ at, side = 1, radius = RING.radius }) => buildLoop(at, side, radius, 0));
  plan.shortcuts.forEach((way: Shortcut, i) => {
    const { from, to } = routeInfo(i + 1);
    if (way.kind === 'loop') all.push(buildLoop((from + to) / 2, way.side ?? 1, way.radius ?? RING.radius, i + 1));
    if (way.kind === 'spiral') all.push(buildSpiral(i + 1, way.side ?? 1, wallLies(from + SPIRAL.take, (way.side ?? 1) * (way.wall ?? 0))));
  });
  return all;
}

/** The frame in the middle of a road inside a shape. */
export function insideOf({ from, to, frames }: Shape, metres: number): Frame {
  const f = clamp((metres - from) / (to - from), 0, 1) * STEPS;
  const [a, b] = [frames[Math.floor(f)], frames[Math.min(STEPS, Math.floor(f) + 1)]] as [Frame, Frame];
  const mix = (key: keyof Frame): Vector3 => a[key].clone().lerp(b[key], f - Math.floor(f));
  return { p: mix('p'), t: mix('t').normalize(), u: mix('u').normalize(), s: mix('s').normalize() };
}
