import * as THREE from 'three';
import { groundAt, shapes } from '../curls';
import { ribbon } from '../ribbon';
import type { Shortcut } from '../plan';
import type { Rib } from '../sweep';
import { plan, pointAt, routeCount, routeInfo } from '../track';
import { add } from '../world';
import { BUMPER, roadEdge } from './land';
import { bridgePart, otherRoad, tunnelPart } from './roads';

// The ways that leave the main road: ice of their own colour, bumpers, bright arrows where they begin, poles under a spiral.
export interface LaneLook {
  floor: Partial<Record<'loop' | 'spiral' | 'lake' | 'river' | 'bridge' | 'tunnel' | 'pink' | 'mint', THREE.Material>>; // by its look or by its kind
  arrows: string;
  pole: THREE.Material;
}
interface Under { shell: THREE.Material; shellTile: number }
interface Rims { bumper: THREE.Material; bumperTile: number }
const TILE = 28;
const RISE = 0.035; // over the main road, where both lie on the same ground

/** Cross-section of a round bumper, `edge` metres from the middle. */
export function thickEdge(edge: number, side: number, ring: boolean): Rib[] {
  const N = 7;
  const deep = ring ? 1.1 : 0.3;
  const round = Array.from({ length: N + 1 }, (_, i): Rib => {
    const a = (i / N) * Math.PI;
    const up = Math.sin(a) ** 0.6;
    return [side * (edge - 0.1 + (BUMPER * (1 - Math.cos(a))) / 2), up * 1.25 - (i === 0 || i === N ? deep : 0), side > 0 ? i / N : 1 - i / N];
  });
  return side > 0 ? round : round.reverse();
}

/** Its ice begins and ends in a tongue on the main road. */
function tongue(metres: number, from: number, to: number, route: number): number {
  const long = 26 * routeInfo(route).scale;
  const near = Math.min(metres - (from === routeInfo(route).from ? from : -1e6), to - metres) / long;
  return Math.sqrt(Math.min(1, Math.max(0.0004, near)));
}

function buildLane(route: number, from: number, to: number, floor: THREE.Material, { bumper, bumperTile }: Rims): void {
  ribbon(floor, (metres) => {
    const edge = roadEdge(metres, route) * tongue(metres, from, to, route);
    return [-1, -0.5, 0, 0.5, 1].map((k): Rib => [k * edge, RISE, 0.5 + (k * edge) / TILE]);
  }, { tile: TILE, route, from, to });
  if (/lake|river/.test(plan.shortcuts[route - 1]?.kind ?? '')) return; // banks of snow are enough there
  const own = shapes().find((shape) => shape.route === route);
  const bridge = bridgePart(route) ?? tunnelPart(route);
  const inside = (part: { from: number; to: number } | null | undefined, metres: number): boolean => !!part && metres > part.from && metres < part.to;
  const ring = (metres: number): boolean => inside(own, metres) || inside(bridge, metres);
  for (const side of [-1, 1]) {
    ribbon(bumper, (metres) => thickEdge(roadEdge(metres, route), side, ring(metres)), {
      tile: bumperTile, route, from, to, shadow: true,
      skip: (metres) => {
        if (ring(metres)) return false;
        const { p, s } = groundAt(metres, 0, route);
        p.addScaledVector(s, side * (roadEdge(metres, route) + BUMPER / 2));
        return otherRoad(p.x, p.z, route).gap < BUMPER / 2;
      },
    });
  }
}

/** Three arrows on the main road and on the first metres of the lane, so everybody sees in time that there is a choice. */
function buildArrows(route: number, color: string, from: number): void {
  const paint = new THREE.MeshBasicMaterial({ color, polygonOffset: true, polygonOffsetFactor: -6, side: THREE.DoubleSide });
  const { scale } = routeInfo(route);
  const position: number[] = [];
  const index: number[] = [];
  for (let k = 0; k < 4; k++) for (const s of [-1, 1]) {
    const start = from + (12 + k * 13) * scale;
    const n = position.length / 3;
    for (const [m, o] of [[0, 3.6], [2.2, 3.6], [5.6, 0], [7.8, 0]] as const) {
      const { p, u } = groundAt(start + m * scale, s * o, route);
      position.push(...p.addScaledVector(u, RISE + 0.03).toArray());
    }
    index.push(n, n + 1, n + 2, n + 1, n + 3, n + 2);
  }
  const geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setIndex(index);
  add(new THREE.Mesh(geometry, paint));
}

/** The lower side of a bridge. */
function buildDeck(route: number, { shell, shellTile }: Under): void {
  const bridge = bridgePart(route);
  if (!bridge) return;
  const edge = roadEdge(0, route) + BUMPER * 0.6;
  ribbon(shell, () => [1, 0.5, 0, -0.5, -1].map((k): Rib => [k * edge, -1, 0.5 + (k * edge) / TILE]), { tile: shellTile, route, ...bridge, shadow: true });
}

/** Striped poles from the ground to a spiral or a bridge, wherever there is no road under them. */
function buildPoles(material: THREE.Material): void {
  const poles: THREE.BufferGeometry[] = [];
  for (let route = 1; route < routeCount(); route++) {
    const part = shapes().find((shape) => shape.route === route && shape.kind === 'spiral') ?? bridgePart(route);
    if (!part) continue;
    const { from, to } = part;
    for (let i = 1; i < 12; i++) for (const side of [-1, 1]) {
      const { p, u } = groundAt(from + ((to - from) * i) / 12, side * (roadEdge(0, route) + 1), route);
      p.addScaledVector(u, -1);
      const ground = pointAt(from).y - 1;
      const high = p.y - ground;
      if (high < 5 || otherRoad(p.x, p.z, route).gap < BUMPER + 1.5) continue;
      poles.push(new THREE.CylinderGeometry(0.55, 0.75, high, 12, 1).translate(p.x, ground + high / 2, p.z));
    }
  }
  for (const pole of poles) {
    const mesh = add(new THREE.Mesh(pole, material));
    mesh.castShadow = mesh.receiveShadow = true;
  }
}

export function buildLanes(rims: Rims & Under, { floor, arrows, pole }: LaneLook): void {
  for (let route = 1; route < routeCount(); route++) {
    const { from, to } = routeInfo(route);
    const { kind, look } = plan.shortcuts[route - 1] as Shortcut;
    const ice = look ?? (kind as keyof LaneLook['floor']);
    const spiral = shapes().find((shape) => shape.route === route && shape.kind === 'spiral');
    buildLane(route, spiral ? spiral.from : from, to, floor[ice] ?? pole, rims);
    buildDeck(route, rims);
    buildArrows(route, arrows, from);
  }
  buildPoles(pole);
}
