import { CatmullRomCurve3, Vector3 } from 'three';
import { angleDelta, clamp } from '../core/math';
import { pace, setPace } from '../core/pace';
import type { TrackPlan } from './plan';
import { WINTER } from './plans/winter';
import { RUNS, breakBridge, hump, joinLane, type Join } from './forks';
import { heightLine, humpAt } from './heights';
import { trunkAt, waveAt } from './jungle/tricks';
import { avalanche, heapAt } from './slide';
import type { TrackSample } from './sample';

// Where the road goes: positions, heights, holes and shortcuts. How it looks lives in circuit.ts.
export type { TrackSample } from './sample';
export interface TrackSpot extends TrackSample { sample: number; offset: number; along: number; route: number }
interface Route { samples: TrackSample[]; step: number; from: number; to: number; half: number; lure: number; grip: number; rise: number; runs: number; scale: number; join: Join; own: { from: number; to: number } }

const NO_HUMP = { up: 0, steep: 0, hole: false };
const TAKE = 40; // metres a way that begins on a wall can be reached from it
/** Route 0 is the main loop, the rest are shortcuts. `scale` is how many metres of the race one metre of a shortcut is worth. */
let routes: Route[] = [];
export let TRACK_LENGTH = 0;
export let LAPS = 4;
/** Metres from the start line to the finish. */
export let RACE = 0;
export let plan: TrackPlan = WINTER[0] as TrackPlan;

const curveOf = (line: readonly (readonly [number, number, number?])[], closed: boolean): CatmullRomCurve3 => {
  const curve = new CatmullRomCurve3(line.map(([x, z]) => new Vector3(x, 0, z)), closed, 'centripetal');
  curve.arcLengthDivisions = 2000;
  return curve;
};
/** Metres after the start line for every point of a layout. */
const metresOf = (curve: CatmullRomCurve3, line: ArrayLike<unknown>, closed: boolean): number[] => {
  const marks = curve.getLengths(2000);
  return Array.from(line, (_, i) => marks[Math.round((i / (closed ? line.length : line.length - 1)) * 2000)] ?? 0);
};

function sampleLine(line: readonly (readonly [number, number, number?])[], closed: boolean, jumps: TrackPlan['jumps']): { samples: TrackSample[]; length: number } {
  const curve = curveOf(line, closed);
  const length = curve.getLength();
  const metres = metresOf(curve, line, closed);
  const height = heightLine(line.map(([, , y = 0], i) => [metres[i] as number, y]), length, closed, jumps);
  const count = Math.round(length);
  const step = length / count;
  const samples = Array.from({ length: closed ? count : count + 1 }, (_, i) => {
    const p = curve.getPointAt(i / count);
    const t = curve.getTangentAt(i / count);
    return { x: p.x, z: p.z, tx: t.x, tz: t.z, bank: 0, ...height(i * step) };
  });
  return { samples, length };
}

/** Nearest place of the main loop, searched everywhere. */
function nearestMain(x: number, z: number): number {
  const main = routes[0] as Route;
  let best = 0;
  let bestDistance = Infinity;
  main.samples.forEach((s, i) => {
    const d = (x - s.x) ** 2 + (z - s.z) ** 2;
    if (d < bestDistance) [best, bestDistance] = [i, d];
  });
  return best * main.step;
}

export function useTrack(next: TrackPlan): void {
  plan = next;
  LAPS = next.laps;
  setPace(next.pace);
  const { samples, length } = sampleLine(plan.layout, true, plan.jumps.filter(({ half }) => !half));
  TRACK_LENGTH = length;
  RACE = next.finish ?? LAPS * length;
  routes = [{ samples, step: length / samples.length, from: 0, to: length, half: next.half, lure: 0, grip: 1, rise: 0, runs: 0, scale: 1, join: { apart: [0, 0], gates: [0, 0] }, own: { from: 0, to: 0 } }];
  const bare = sampleLine(plan.layout, true, []).samples;
  for (const { kind, layout, half, lure, grip = 1, wall, rise = 0, gap = 0 } of plan.shortcuts) {
    const runs = RUNS[kind as keyof typeof RUNS] ?? 0;
    const line = sampleLine(layout, false, []);
    const [first, last] = [layout[0], layout[layout.length - 1]] as [readonly number[], readonly number[]];
    const [from, to] = [nearestMain(first[0] as number, first[1] as number), nearestMain(last[0] as number, last[1] as number)];
    const join = joinLane(line.samples, bare, indexAt(from), indexAt(to), half, routeInfo(0).half, wall ? TAKE : 0, rise, runs);
    if (gap) breakBridge(line.samples, join, gap);
    const at = (sample: number): number => from + ((to - from) * sample) / (line.samples.length - 1);
    const own = { from: at(join.apart[0]), to: at(join.apart[1]) };
    routes.push({ samples: line.samples, step: line.length / (line.samples.length - 1), half, lure, grip, rise, runs, scale: (to - from) / line.length, from, to, join, own });
  }
}

const lap = (metres: number): number => ((metres % TRACK_LENGTH) + TRACK_LENGTH) % TRACK_LENGTH;
export const routeCount = (): number => routes.length;
export const routeInfo = (route: number): Readonly<Pick<Route, 'from' | 'to' | 'half' | 'lure' | 'grip' | 'rise' | 'scale' | 'own'>> => routes[route] as Route;
/** Is this place of the lap covered by the shortcut? */
export const onRoute = (metres: number, route: number): boolean => lap(metres) >= routeInfo(route).from && lap(metres) <= routeInfo(route).to;

/** Two cars side by side on different roads: neither can get to the other before the roads meet again. */
export const apart = (a: { route: number; progress: number }, b: { route: number; progress: number }): boolean =>
  a.route !== b.route && ((a.route > 0 && onRoute(b.progress, a.route)) || (b.route > 0 && onRoute(a.progress, b.route)));
/** On which road somebody is at this place who comes from one and wants to get to the other. */
export const wayTo = (metres: number, from: number, to: number): number => (to && onRoute(metres, to) ? to : from && onRoute(metres, from) ? from : 0);

/** Index of a sample, whole or in between, for a place on the lap. */
function indexOn(r: Route, metres: number): number {
  return ((lap(metres) - r.from) / (r.to - r.from)) * (r === routes[0] ? r.samples.length : r.samples.length - 1);
}
const pick = (r: Route, i: number): TrackSample => (r === routes[0] ? r.samples[((i % r.samples.length) + r.samples.length) % r.samples.length] : r.samples[clamp(i, 0, r.samples.length - 1)]) as TrackSample;

/** Point on the centre line, `metres` after the start line (negative is before it). Outside a shortcut the main road answers. */
export function pointAt(metres: number, route = 0): TrackSample {
  const r = (route && onRoute(metres, route) ? routes[route] : routes[0]) as Route;
  const f = indexOn(r, metres);
  const i = Math.floor(f);
  const a = pick(r, i);
  const b = pick(r, i + 1);
  const k = f - i;
  const mix = (p: number, q: number): number => p + (q - p) * k;
  return { x: mix(a.x, b.x), y: mix(a.y, b.y), z: mix(a.z, b.z), tx: mix(a.tx, b.tx), tz: mix(a.tz, b.tz), slope: mix(a.slope, b.slope), bank: mix(a.bank, b.bank), solid: a.solid && b.solid };
}

export const headingAt = (metres: number, route = 0): number => {
  const p = pointAt(metres, route);
  return Math.atan2(-p.tz, p.tx);
};

/** How high a bridge is here over the ground; a tunnel is under it, so less than nothing. */
export function raisedAt(metres: number, route: number): number {
  const { rise, runs, own, scale } = routes[route] as Route;
  return rise * hump((lap(metres) - own.from) / (own.to - own.from), runs, (own.to - own.from) / scale);
}

/** What moves under a car on the back of the giant snake when it is awake. */
export function backAt(metres: number, route: number): { up: number; steep: number; hole: boolean } {
  if (avalanche.since < 0 || plan.shortcuts[route - 1]?.kind !== 'snake') return NO_HUMP;
  const { own, scale } = routes[route] as Route;
  return { ...waveAt((lap(metres) - own.from) / scale, (own.to - own.from) / scale, avalanche.since, pace.now), hole: false };
}

const CHOICE = 90; // metres before a fork where a driver looks for a way
/** Where the road goes for somebody who looks along `heading`. Where others leave there are several answers, and the one he is looking at counts. */
export function roadFor(metres: number, route: number, heading: number): { heading: number; fork: boolean } {
  const ahead = headingAt(metres, route);
  const m = lap(metres);
  let best = ahead;
  let fork = false;
  if (!route) routes.forEach((r, i) => {
    if (!i || m <= r.from - CHOICE || m >= r.join.gates[0] * (routes[0] as Route).step + 12) return;
    fork = true;
    const other = headingAt(Math.max(m, r.from + 1), i);
    if (Math.abs(angleDelta(heading, other)) < Math.abs(angleDelta(heading, best))) best = other;
  });
  return { heading: best, fork };
}

export const indexAt = (metres: number, route = 0): number => Math.round(indexOn(routes[route] as Route, metres));

/** Nearest place on one route. Searches around the previous index, so it is cheap and never jumps across the infield. */
export function locate(x: number, z: number, near: number, route = 0, reach = 12): TrackSpot {
  const r = routes[route] as Route;
  let best = near;
  let bestDistance = Infinity;
  for (let i = near - reach; i <= near + reach; i++) {
    const s = pick(r, i);
    const d = (x - s.x) ** 2 + (z - s.z) ** 2;
    if (d < bestDistance) [best, bestDistance] = [i, d];
  }
  if (route) best = clamp(best, 0, r.samples.length - 1);
  const s = pick(r, best);
  const [dx, dz] = [x - s.x, z - s.z];
  const ahead = clamp(dx * s.tx + dz * s.tz, -r.step, r.step);
  const share = (best * r.step + ahead) / ((route ? r.samples.length - 1 : r.samples.length) * r.step);
  const next = pick(r, best + (ahead < 0 ? -1 : 1));
  const offset = dz * s.tx - dx * s.tz;
  const y = s.y + (next.solid === s.solid ? (next.y - s.y) * Math.abs(ahead / r.step) : 0) + s.bank * offset;
  const along = lap(r.from + share * (r.to - r.from));
  const { up, steep, hole } = route ? backAt(along, route) : heapAt(plan, along, offset) ?? trunkAt(plan.sneezes, along, offset) ?? humpAt(plan.jumps, along, offset);
  const sample = route ? best : ((best % r.samples.length) + r.samples.length) % r.samples.length;
  return { ...s, y: y + up, slope: s.slope + steep, solid: s.solid && !hole, sample, route, offset, along };
}

/** Can a car change between the main road and this shortcut here? Only where the two touch. */
function touching(r: Route, sample: number, onLane: boolean): boolean {
  const { apart, gates } = r.join;
  if (onLane) return sample < apart[0] || sample > apart[1];
  return (sample >= indexAt(r.from) - 4 && sample < gates[0]) || (sample > gates[1] && sample <= indexAt(r.to) + 4);
}

/** Can these two touch? Not when one of them is on a shortcut away from the main road: a way through the air crosses it on the flat map. */
export const meet = (a: { route: number; sample: number }, b: { route: number; sample: number }): boolean =>
  a.route === b.route || [a, b].every(({ route, sample }) => !route || touching(routes[route] as Route, sample, true));

/** Like `locate`, but near a fork it also decides which of the two roads the car is on. */
export function follow(x: number, z: number, near: number, route: number): TrackSpot {
  let best = locate(x, z, near, route);
  if (routes.length === 1) return best;
  const beyond = ({ offset, route: on }: TrackSpot): number => Math.abs(offset) - routeInfo(on).half; // metres outside its road
  let bestShare = Math.abs(best.offset) / routeInfo(route).half;
  for (let other = 0; other < routes.length; other++) {
    if (other === route || (other && route)) continue;
    if (!touching(routes[other || route] as Route, best.sample, route > 0)) continue;
    const r = routes[other] as Route;
    const spot = locate(x, z, Math.round(indexOn(r, clamp(best.along, r.from, r.to - 0.01))), other, 40);
    const share = Math.abs(spot.offset) / r.half;
    const end = other && (spot.sample === 0 || spot.sample === r.samples.length - 1 || !touching(r, spot.sample, true));
    // A little stubborn, so a car between two roads does not flicker from one to the other.
    // Between both he goes to the nearer one.
    if (!end && (share < bestShare * 0.75 || (bestShare > 1 && beyond(spot) < beyond(best)))) [best, bestShare] = [spot, share];
  }
  const { samples } = routes[best.route] as Route;
  if (best.route && (best.sample === 0 || best.sample === samples.length - 1)) return locate(x, z, indexAt(best.along), 0, 40); // the shortcut is over
  return best;
}

/** The same place on the main road, as long as nothing divides it from the way he is on. */
export function backOnMain(x: number, z: number, spot: TrackSpot): TrackSpot | null {
  return spot.route && touching(routes[spot.route] as Route, spot.sample, true) ? locate(x, z, indexAt(spot.along), 0, 40) : null;
}

/** First place with a road under it, starting from `metres`. */
export function solidFrom(metres: number, route = 0): number {
  let at = metres;
  while ((!pointAt(at, route).solid || (!route && humpAt(plan.jumps, lap(at), 0).hole)) && at < metres + 200) at++;
  return at;
}

useTrack(plan);
