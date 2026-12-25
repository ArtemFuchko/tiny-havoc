import * as THREE from 'three';
import { TRACK_LENGTH, pointAt, type TrackSample } from './track';
import { add } from './world';

/** Point of a cross-section: sideways offset, height, texture coordinate. */
export type Rib = readonly [offset: number, height: number, u: number];
export interface SweepOptions {
  tile: number; // metres of road per picture
  from?: number;
  to?: number;
  route?: number;
  shadow?: boolean;
  skip?: (metres: number) => boolean;
  wave?: (metres: number, rib: number) => readonly [offset: number, height: number]; // uneven shapes, such as snow banks
}

const CHUNK = 90; // short pieces, so the renderer can leave out what is behind the camera
let every = 1; // metres between two rings
/** Roads that lie next to the one in use need fewer rings and longer pieces. */
export function sparsely(work: () => void): void {
  every = 3;
  work();
  every = 1;
}

/** Side vector of the road is (-tz, tx): positive offsets are on the right. */
export const beside = (p: TrackSample, offset: number, up = 0): THREE.Vector3 => new THREE.Vector3(p.x - p.tz * offset, p.y + p.bank * offset + up, p.z + p.tx * offset);

function piece(ribs: readonly Rib[], material: THREE.Material, stops: readonly number[], options: SweepOptions): void {
  const { tile, route = 0, shadow = false, wave } = options;
  const n = ribs.length;
  const position: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  stops.forEach((metres, i) => {
    // The last ring before a hole keeps the height of the ramp edge.
    const p = pointAt(metres, route);
    ribs.forEach(([offset, height, u], k) => {
      const [aside, up] = wave?.(metres, k) ?? [0, 0];
      position.push(...beside(p, offset + aside, height + up).toArray());
      uv.push(u, metres / tile);
      if (i === stops.length - 1 || k === n - 1) return;
      const a = i * n + k;
      index.push(a, a + 1, a + n, a + 1, a + n + 1, a + n);
    });
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const mesh = add(new THREE.Mesh(geometry, material));
  mesh.receiveShadow = true;
  mesh.castShadow = shadow;
}

/** Pulls a cross-section along the road, leaving out holes and skipped places. */
export function sweep(ribs: readonly Rib[], material: THREE.Material, options: SweepOptions): void {
  const { from = 0, to = TRACK_LENGTH, route = 0, skip } = options;
  const steps = Math.ceil(to - from);
  let stops: number[] = [];
  let last: number | null = null; // left out so far, but an edge has to stay where it is
  const flush = (): void => {
    if (last !== null) stops.push(last);
    if (stops.length > 1) piece(ribs, material, stops, options);
    [stops, last] = [[], null];
  };
  for (let i = 0; i <= steps; i++) {
    const metres = from + ((to - from) * i) / steps;
    if (!pointAt(metres, route).solid || skip?.(metres)) {
      flush();
      continue;
    }
    if (i % every && stops.length) {
      last = metres;
      continue;
    }
    stops.push(metres);
    last = null;
    if (stops.length <= CHUNK) continue;
    flush();
    stops.push(metres);
  }
  flush();
}
