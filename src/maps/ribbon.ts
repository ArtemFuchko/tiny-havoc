import * as THREE from 'three';
import { curled, groundAt, stretchAt } from './curls';
import { beside } from './sample';
import { TRACK_LENGTH, pointAt, routeInfo } from './track';
import { add } from './world';

/** Point of a cross-section: sideways offset, height, texture coordinate. */
export type Rib = readonly [offset: number, height: number, u: number];

/** Pulls a changing cross-section along a road, through loops and up walls. */
export interface RibbonOptions {
  tile: number; // real metres of road per picture
  route?: number;
  from?: number; // metres of the race
  to?: number;
  step?: number; // metres between two rings, in loops and on walls it is one
  shadow?: boolean;
  along?: boolean; // the picture lies across: its height goes over the ribs, its width along the road
  skip?: (metres: number) => boolean;
}

const CHUNK = 100; // rings; short pieces, so the renderer can leave out what is behind the camera

function piece(rows: readonly { ribs: readonly Rib[]; metres: number; way: number }[], material: THREE.Material, { tile, route = 0, shadow = false, along = false }: RibbonOptions): void {
  const position: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  const n = rows[0]?.ribs.length ?? 0;
  rows.forEach(({ ribs, metres, way }, i) => {
    const flat = curled(metres, route) ? null : pointAt(metres, route);
    ribs.forEach(([offset, height, u], k) => {
      if (flat) position.push(...beside(flat, offset, height).toArray());
      else {
        const { p, u: up } = groundAt(metres, offset, route);
        position.push(...p.addScaledVector(up, height).toArray());
      }
      if (along) uv.push(way / tile, u);
      else uv.push(u, way / tile);
      if (i === rows.length - 1 || k === n - 1) return;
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

/** `ribs` gives the cross-section at a place; it must always have the same number of points. */
export function ribbon(material: THREE.Material, ribs: (metres: number) => readonly Rib[], options: RibbonOptions): void {
  const { route = 0, from = 0, to = TRACK_LENGTH, step = 2, skip } = options;
  const { scale } = routeInfo(route);
  let rows: { ribs: readonly Rib[]; metres: number; way: number }[] = [];
  let way = from;
  const flush = (): void => {
    if (rows.length > 1) piece(rows, material, options);
    rows = [];
  };
  for (let metres = from; ;) {
    const missing = !pointAt(metres, route).solid || skip?.(metres);
    if (missing) flush();
    else {
      rows.push({ ribs: ribs(metres), metres, way });
      if (rows.length > CHUNK) {
        const last = rows[rows.length - 1];
        flush();
        if (last) rows = [last];
      }
    }
    if (metres >= to) break;
    const long = stretchAt(metres + 0.01, route);
    const next = Math.min(to, metres + (missing ? 0.5 : (curled(metres, route) ? 1.25 : step) / long) * scale);
    way += ((next - metres) / scale) * stretchAt((metres + next) / 2, route);
    metres = next;
  }
  flush();
}
