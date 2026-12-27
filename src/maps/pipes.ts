import type { Frame } from './rings';
import { clamp } from '../core/math';
import { plan, routeInfo } from './track';

// A giant pipe: a way that rolls itself up. For the race it is a flat road that gets much wider, in the real world its sides bend up until they nearly touch over the car,
// so one can drive up to the ceiling on both sides. A slit in the roof lets the light in.
/** `radius` of the pipe, `half` how far from its lowest line a car can get, `roll` metres of road in which it rolls up and opens again, `lead` metres before that it is an ordinary road. */
export const PIPE = { radius: 11, half: 25.5, roll: 62, lead: 34 };
const smooth = (k: number): number => { const t = clamp(k, 0, 1); return t * t * (3 - 2 * t); };

export const isPipe = (route: number): boolean => plan.shortcuts[route - 1]?.kind === 'pipe';

/** How far the road is rolled up here, 0 flat to 1. `metres` of the lap. */
export function rolledAt(metres: number, route: number): number {
  if (!isPipe(route)) return 0;
  const { own, scale } = routeInfo(route);
  const near = Math.min(metres - own.from, own.to - metres) / scale - PIPE.lead;
  return smooth(near / PIPE.roll);
}

/** Half width for the middle of a car. */
export function pipeHalf(metres: number, route: number): number {
  const { half } = routeInfo(route);
  return half + (PIPE.half - half) * rolledAt(metres, route);
}

/** How steep the ground is here, in radians, positive on the right; over a quarter turn it is a ceiling. */
export const pipeTilt = (metres: number, offset: number, route: number): number => (offset * rolledAt(metres, route)) / PIPE.radius;

/** How far the pipe reaches to each side on the ground. */
export function pipeWide(metres: number, route: number, edge: number): number {
  const bend = rolledAt(metres, route) / PIPE.radius;
  return bend * edge < 0.02 ? edge : Math.sin(Math.min(Math.PI / 2, bend * edge)) / bend;
}

/** Rolls a flat place up. */
export function rolled({ p, t, u, s }: Frame, offset: number, metres: number, route: number): Frame {
  const angle = pipeTilt(metres, offset, route);
  if (Math.abs(angle) < 1e-4) return { p: p.addScaledVector(s, offset), t, u, s };
  const radius = offset / angle;
  const [c, d] = [Math.cos(angle), Math.sin(angle)];
  p.addScaledVector(s, radius * d).addScaledVector(u, radius * (1 - c));
  return { p, t, u: u.clone().multiplyScalar(c).addScaledVector(s, -d), s: s.clone().multiplyScalar(c).addScaledVector(u, d) };
}
