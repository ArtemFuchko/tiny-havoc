import * as THREE from 'three';
import type { CabinEdge } from './bodies';

/** One slice across the car at `x`: half width, bottom, shoulder line, top. */
export type Station = readonly [x: number, halfWidth: number, bottom: number, shoulder: number, top: number];
type Point = readonly [x: number, y: number, z: number];

// The livery texture is an atlas of three strips: the car from above, its right side, its left side.
export const PAINT_AREA = { length: 5.4, width: 2.7, height: 2.4 } as const;

/** Flat triangles with atlas coordinates picked by the direction each face looks. */
export class Panels {
  private readonly position: number[] = [];
  private readonly uv: number[] = [];

  triangle(a: Point, b: Point, c: Point): void {
    const n = new THREE.Triangle(new THREE.Vector3(...a), new THREE.Vector3(...b), new THREE.Vector3(...c)).getNormal(new THREE.Vector3());
    const strip = Math.abs(n.z) <= 0.72 ? 0 : n.z > 0 ? 1 : 2;
    for (const [x, y, z] of [a, b, c]) {
      this.position.push(x, y, z);
      this.uv.push(x / PAINT_AREA.length + 0.5, (strip + (strip ? 1 - y / PAINT_AREA.height : z / PAINT_AREA.width + 0.5)) / 3);
    }
  }

  quad(a: Point, b: Point, c: Point, d: Point): void {
    this.triangle(a, b, c);
    this.triangle(a, c, d);
  }

  build(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.position, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.computeVertexNormals();
    return g;
  }
}

function section([x, w, bottom, shoulder, top]: Station, lift: number): Point[] {
  const half: [number, number][] = [[0, top + 0.035], [w * 0.52, top + 0.02], [w * 0.84, top - 0.035], [w * 0.98, shoulder], [w, bottom + (shoulder - bottom) * 0.45], [w * 0.9, bottom]];
  const right = half.map(([z, y]): Point => [x, y + lift, z]);
  const left = half.slice(1).reverse().map(([z, y]): Point => [x, y + lift, -z]);
  return [...right, ...left];
}

/** Faceted body shell, from tail to nose. */
export function shell(stations: readonly Station[], lift: number): THREE.BufferGeometry {
  const panels = new Panels();
  const rings = stations.map((s) => section(s, lift));
  const at = (ring: readonly Point[], k: number): Point => ring[k % ring.length] as Point;
  rings.slice(1).forEach((front, i) => {
    const back = rings[i] as Point[];
    back.forEach((_, k) => panels.quad(at(back, k), at(back, k + 1), at(front, k + 1), at(front, k)));
  });
  const cap = (ring: readonly Point[], flip: boolean): void => {
    const [x] = at(ring, 0);
    const y = ring.reduce((sum, p) => sum + p[1], 0) / ring.length;
    ring.forEach((_, k) => (flip ? panels.triangle([x, y, 0], at(ring, k + 1), at(ring, k)) : panels.triangle([x, y, 0], at(ring, k), at(ring, k + 1))));
  };
  cap(rings[0] as Point[], true);
  cap(rings[rings.length - 1] as Point[], false);
  return panels.build();
}

/** Angular cabin: painted frame and roof with inset windows. */
export function cabin(base: CabinEdge, roof: CabinEdge, lift: number): { frame: THREE.BufferGeometry; glass: THREE.BufferGeometry } {
  const corner = ([front, rear, w, y]: CabinEdge, isFront: boolean, side: number): Point => [isFront ? front : rear, y + lift, w * side];
  const frame = new Panels();
  const glass = new Panels();
  /** Window on a wall, shrunk towards its middle and lifted slightly off the surface. */
  const pane = (a: Point, b: Point, c: Point, d: Point, u0: number, u1: number, v0: number, v1: number): void => {
    const [va, vb, vc, vd] = [a, b, c, d].map((p) => new THREE.Vector3(...p)) as [THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3];
    const out = vb.clone().sub(va).cross(vd.clone().sub(va)).normalize().multiplyScalar(0.014);
    const at = (u: number, v: number): Point => {
      const p = va.clone().lerp(vb, u).lerp(vd.clone().lerp(vc, u), v).add(out);
      return [p.x, p.y, p.z];
    };
    glass.quad(at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1));
  };
  const wall = (a: Point, b: Point, c: Point, d: Point, panes: readonly (readonly [number, number])[], v1: number): void => {
    frame.quad(a, b, c, d);
    panes.forEach(([u0, u1]) => pane(a, b, c, d, u0, u1, 0.1, v1));
  };
  const f = (e: CabinEdge, s: number): Point => corner(e, true, s);
  const r = (e: CabinEdge, s: number): Point => corner(e, false, s);
  wall(f(base, 1), f(base, -1), f(roof, -1), f(roof, 1), [[0.05, 0.95]], 0.93);
  wall(r(base, -1), r(base, 1), r(roof, 1), r(roof, -1), [[0.07, 0.93]], 0.9);
  wall(r(base, 1), f(base, 1), f(roof, 1), r(roof, 1), [[0.24, 0.5], [0.54, 0.93]], 0.86);
  wall(f(base, -1), r(base, -1), r(roof, -1), f(roof, -1), [[0.07, 0.46], [0.5, 0.76]], 0.86);
  // Slightly raised roof panel with a bevel all round.
  const lid = (s: number, front: boolean): Point => {
    const [x, y, z] = corner(roof, front, s);
    return [x + (front ? -0.09 : 0.09), y + 0.055, z * 0.88];
  };
  frame.quad(lid(1, false), lid(1, true), lid(-1, true), lid(-1, false));
  frame.quad(f(roof, 1), f(roof, -1), lid(-1, true), lid(1, true));
  frame.quad(r(roof, -1), r(roof, 1), lid(1, false), lid(-1, false));
  frame.quad(r(roof, 1), f(roof, 1), lid(1, true), lid(1, false));
  frame.quad(f(roof, -1), r(roof, -1), lid(-1, false), lid(-1, true));
  return { frame: frame.build(), glass: glass.build() };
}

/** Angular wheel arch lip. */
export function arch(inner: number, outer: number, depth: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outer, -0.12, Math.PI + 0.12, false);
  shape.absarc(0, 0, inner, Math.PI + 0.12, -0.12, true);
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.03, bevelSegments: 1, curveSegments: 5 });
}
