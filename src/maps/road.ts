import * as THREE from 'three';
import { asphalt, checkers, curbStripes } from './textures';
import { CURB_WIDTH, RAIL, TRACK_LENGTH, TRACK_WIDTH, plan, pointAt, routeCount, routeInfo } from './track';
import { crossed, onMainRoad } from './borders';
import { laneEdge } from './forks';
import type { SurfaceKind } from './plan';
import { beside, sweep, type Rib } from './sweep';
import { add } from './world';

export const HALF = TRACK_WIDTH / 2;

/** Guardrails along the main road and along shortcuts with closed sides; `inside` is a part of a shortcut that has walls of its own. */
export function buildRails(color: string, postColor: string, inside?: (route: number) => { from: number; to: number }): void {
  const steel = new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.35, side: THREE.DoubleSide });
  const spots: THREE.Matrix4[] = [];
  const lay = (route: number, line: number, from: number, to: number, skip: (metres: number) => boolean): void => {
    const side = Math.sign(line);
    for (const y of [0.55, 1.08]) {
      const at = (out: number, h: number): Rib => [line + side * out, y + h, 0];
      sweep([at(0.06, -0.2), at(-0.08, -0.11), at(0.02, 0), at(-0.08, 0.11), at(0.06, 0.2)], steel, { tile: 10, shadow: true, route, from, to, skip });
    }
    const count = Math.round((to - from) / 5);
    for (let i = 0; i < count; i++) {
      const metres = from + (i / count) * (to - from);
      const p = pointAt(metres, route);
      if (p.solid && !skip(metres)) spots.push(new THREE.Matrix4().makeRotationY(Math.atan2(-p.tz, p.tx)).setPosition(beside(p, line + side * 0.2, 0.68)));
    }
  };
  for (const side of [-1, 1]) {
    lay(0, side * RAIL, 0, TRACK_LENGTH, (metres) => crossed(metres, side * RAIL, 0));
    for (let i = 1; i < routeCount(); i++) {
      const { from, to, half, open } = routeInfo(i);
      const line = side * laneEdge(half);
      const walls = inside?.(i);
      if (!open) lay(i, line, from, to, (metres) => (walls && metres > walls.from && metres < walls.to) || onMainRoad(metres, i, line));
    }
  }
  const posts = add(new THREE.InstancedMesh(new THREE.BoxGeometry(0.26, 1.45, 0.26), new THREE.MeshStandardMaterial({ color: postColor, roughness: 0.8 }), spots.length));
  spots.forEach((m, i) => posts.setMatrixAt(i, m));
  posts.castShadow = true;
  posts.frustumCulled = false;
}

function buildStartLine(): void {
  const start = pointAt(0);
  const line = add(new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, TRACK_WIDTH).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ map: checkers(3, 22), roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 }),
  ));
  line.position.set(start.x, start.y + 0.03, start.z);
  line.rotation.y = Math.atan2(-start.tz, start.tx);
  line.receiveShadow = true;
}

/** Driving surface and curbs. `looks` paints the surfaces a map uses besides asphalt. */
export function buildRoad(looks: Partial<Record<SurfaceKind | 'curb', () => THREE.Material>> = {}): void {
  const other = [...(plan.surfaces ?? [])].sort((a, b) => a.from - b.from);
  const flat: readonly Rib[] = [[-HALF, 0.01, 0], [HALF, 0.01, 1]];
  const asphaltLook = looks.asphalt?.() ?? new THREE.MeshStandardMaterial({ map: asphalt(), roughness: 0.86 });
  let from = 0;
  for (const s of [...other, { from: TRACK_LENGTH, to: TRACK_LENGTH, kind: 'asphalt' as const }]) {
    if (s.from > from) sweep(flat, asphaltLook, { tile: 26, from, to: s.from });
    if (s.to > s.from) sweep(flat, looks[s.kind]?.() ?? asphaltLook, { tile: 26, from: s.from, to: s.to });
    from = s.to;
  }
  const stripes = looks.curb?.() ?? new THREE.MeshStandardMaterial({ map: curbStripes(), roughness: 0.6, side: THREE.DoubleSide });
  for (const s of [-1, 1]) {
    const curb: readonly Rib[] = [[s * HALF, 0.01, 0], [s * (HALF + 0.3), 0.12, 0.2], [s * (HALF + CURB_WIDTH), 0.14, 0.9], [s * (HALF + CURB_WIDTH + 0.1), -0.05, 1]];
    sweep(curb, stripes, { tile: 7, skip: (metres) => plan.theme !== 'stadium' && crossed(metres, s * (HALF + 1), -0.3) });
  }
  buildStartLine();
}
