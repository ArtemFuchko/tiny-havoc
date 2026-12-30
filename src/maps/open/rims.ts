import { clamp } from '../../core/math';
import { groundAt, shapes, wallAt } from '../curls';
import { rolledAt } from '../pipes';
import type { Rib } from '../ribbon';
import { plan, routeCount } from '../track';
import { BUMPER, roadEdge } from './land';
import { bridgePart, otherRoad, tunnelPart } from './roads';

// How thick the bumper beside a road is. Where two roads part both grow out of one sharp nose, right where a car can no longer choose: nobody is pushed aside by something he does not see.
const NOSE = 0.3; // metres of its tip

/** Cross-section of a round bumper, `edge` metres from the middle; `ring` is the thick rim of a road in the air. */
export function thickEdge(edge: number, side: number, ring: boolean, wide = BUMPER): Rib[] {
  const N = 7;
  const deep = ring ? 1.1 : 0.3;
  const high = 0.7 + 0.55 * Math.min(1, wide / BUMPER);
  const round = Array.from({ length: N + 1 }, (_, i): Rib => {
    const a = (i / N) * Math.PI;
    const up = Math.sin(a) ** 0.6;
    return [side * (edge - 0.1 + (wide * (1 - Math.cos(a))) / 2), up * high - (i === 0 || i === N ? deep : 0), side > 0 ? i / N : 1 - i / N];
  });
  return side > 0 ? round : round.reverse();
}

/** Is this place of a road in the air, where nothing else lies beside it? */
export function ringAt(metres: number, route: number): boolean {
  const inside = (part: { from: number; to: number } | null): boolean => !!part && metres > part.from && metres < part.to;
  if (shapes().some((shape) => shape.route === route && inside(shape))) return true;
  return route > 0 && (inside(bridgePart(route) ?? tunnelPart(route)) || rolledAt(metres, route) > 0);
}

/** A spiral has just taken the upper part of the wall: the bumper up there ends and another one begins further down. */
const cutHere = (metres: number, side: number): boolean => !!plan.walls?.some((w) => w.side === side && w.cut !== undefined && metres > w.cut - 1.3 && metres < w.cut + 1.3);

/** How wide the bumper is here; 0 where another road goes on beside this one. The room between two roads belongs half to each. */
export function rimAt(metres: number, side: number, route = 0): number {
  if (routeCount() < 2 || ringAt(metres, route)) return BUMPER;
  if (!route && cutHere(metres, side)) return 0;
  if (!route && wallAt(metres, side)) return BUMPER;
  const { p, s } = groundAt(metres, 0, route);
  p.addScaledVector(s, side * roadEdge(metres, route));
  const room = otherRoad(p.x, p.z, route).gap / 2;
  return room < NOSE / 2 ? 0 : clamp(room, NOSE, BUMPER);
}
