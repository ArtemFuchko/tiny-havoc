import * as THREE from 'three';
import { add } from '../maps/world';
import type { Line, Point, Surface } from './contour';

// Turns surfaces and lines of `contour` into meshes: level ground, and stones along an edge. Pictures repeat by metres, so neighbours fit together.
/** Level ground; its picture repeats every `tile` metres. `x`, `z` move it, the picture stays with the town. */
export function layGround(material: THREE.Material, { triangles }: Surface, y: number, tile: number, x = 0, z = 0): THREE.Mesh | null {
  if (!triangles.length) return null;
  const count = triangles.length / 2;
  const [position, normal, uv] = [new Float32Array(count * 3), new Float32Array(count * 3), new Float32Array(count * 2)];
  for (let i = 0; i < count; i++) {
    const [px, pz] = [(triangles[i * 2] as number) + x, (triangles[i * 2 + 1] as number) + z];
    position.set([px, y, pz], i * 3);
    normal[i * 3 + 1] = 1;
    uv.set([px / tile, -pz / tile], i * 2);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const mesh = add(new THREE.Mesh(geometry, material));
  mesh.receiveShadow = true;
  return mesh;
}

/** One rib of an edge: metres to the left of the line (away from its surface), height, and where that is across the picture. */
export type Rib = readonly [out: number, up: number, u: number];
/** Pulls a shape along lines. `long`: metres of one picture; `keep` leaves out pieces, for example where another surface goes on. */
export function layEdge(material: THREE.Material, lines: readonly Line[], ribs: readonly Rib[], long: number, x = 0, z = 0, keep: (p: Point, out: Point) => boolean = () => true): THREE.Mesh | null {
  const [position, uv, index]: [number[], number[], number[]] = [[], [], []];
  const wide = ribs.length;
  for (const { points, closed } of lines) {
    const n = points.length;
    if (n < 2) continue;
    const whole = points.reduce((sum, p, i) => sum + (i || closed ? Math.hypot(p.x - (points[(i - 1 + n) % n] as Point).x, p.z - (points[(i - 1 + n) % n] as Point).z) : 0), 0);
    const scale = (closed ? Math.max(1, Math.round(whole / long)) : whole / long) / whole; // whole pictures, so the ends meet
    const first = position.length / 3;
    let way = 0;
    for (let i = 0; i < n + (closed ? 1 : 0); i++) {
      const at = (k: number): Point => points[closed ? (k + n) % n : Math.max(0, Math.min(n - 1, k))] as Point;
      const [a, p, b] = [at(i - 1), at(i), at(i + 1)];
      if (i) way += Math.hypot(p.x - a.x, p.z - a.z);
      const far = Math.hypot(b.x - a.x, b.z - a.z) || 1;
      const out = { x: (b.z - a.z) / far, z: -(b.x - a.x) / far };
      for (const [aside, up, u] of ribs) {
        position.push(p.x + x + out.x * aside, up, p.z + z + out.z * aside);
        uv.push(u, way * scale);
      }
      if (i === n - (closed ? 0 : 1) || !keep({ x: (p.x + b.x) / 2, z: (p.z + b.z) / 2 }, out)) continue;
      for (let k = 0; k < wide - 1; k++) {
        const q = first + i * wide + k;
        index.push(q, q + wide, q + 1, q + 1, q + wide, q + wide + 1);
      }
    }
  }
  if (!index.length) return null;
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const mesh = add(new THREE.Mesh(geometry, material));
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
