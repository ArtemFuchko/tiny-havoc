import * as THREE from 'three';
import { clamp } from '../../core/math';
import { WALL_WAY, halfAt, reachAt, shiftAt, squeezeAt, wallAt } from '../curls';
import { isPipe, pipeWide } from '../pipes';
import { TRACK_LENGTH, pointAt, routeCount } from '../track';
import { add } from '../world';
import { DEEP, VERGE, canyonAt, pondAt } from './canyons';
import { hillAt } from './hills';
import { findLakes, lakeAt } from './lakes';
import { cutAt, findCuts } from './tunnels';
import { LIP, groundRoads, measureRoads, nearestRoad, otherRoad, underSpiral, type Mark } from './roads';

// Open country around a long track: hills far away, level ground beside every road, a plateau behind every wall and a canyon under every jump.
export const BUMPER = 2.2; // width of what stands beside the road
const CELL = 7;
const AROUND = 330; // metres of country beyond the road

const smooth = (a: number, b: number, x: number): number => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const hash = (i: number, k: number): number => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
/** Soft bumps between 0 and 1. */
export function bumps(x: number, z: number, size: number): number {
  const [u, v] = [x / size, z / size];
  const [i, k] = [Math.floor(u), Math.floor(v)];
  const [a, b] = [smooth(0, 1, u - i), smooth(0, 1, v - k)];
  const low = hash(i, k) * (1 - a) + hash(i + 1, k) * a;
  return low * (1 - b) + (hash(i, k + 1) * (1 - a) + hash(i + 1, k + 1) * a) * b;
}

/** Outer edge of the road or of the top of its wall, on the ground: metres from the middle and height over the road. */
export function rim(metres: number, side: number, route = 0): { aside: number; up: number } {
  const share = route ? 0 : wallAt(metres, side);
  const flat = halfAt(metres, route) + LIP;
  if (isPipe(route)) return { aside: pipeWide(metres, route, flat) + 0.8, up: 0 };
  if (!share) return { aside: flat + shiftAt(metres, route), up: 0 };
  // The same bend as the wall itself, only partly grown.
  const lean = share * WALL_WAY.steep;
  const long = WALL_WAY.foot + reachAt(metres, side) + LIP;
  const bend = Math.min(long, lean * WALL_WAY.radius);
  const at = bend / WALL_WAY.radius;
  const rest = long - bend;
  return { aside: halfAt(metres) - WALL_WAY.foot + WALL_WAY.radius * Math.sin(at) + rest * Math.cos(at), up: WALL_WAY.radius * (1 - Math.cos(at)) + rest * Math.sin(at) };
}

/** Has to come first: everything else asks where the roads and lakes are. */
export function measureLand(): void {
  measureRoads();
  findLakes();
  findCuts();
}

export interface Ground { y: number; far: number; metres: number; offset: number; route: number }
/** Height of the country at a place, and where the nearest road is. */
export function landAt(x: number, z: number): Ground {
  const { what: best, far } = nearestRoad(x, z) as { what: Mark; far: number };
  const { p } = best;
  const offset = (z - p.z) * p.tx - (x - p.x) * p.tz;
  const metres = best.metres + (x - p.x) * p.tx + (z - p.z) * p.tz;
  const top = rim(metres, Math.sign(offset) || 1, best.route).up;
  const rough = (bumps(x, z, 26) - 0.5) * 1.6;
  const near = p.y + top + rough * smooth(20, 45, far);
  const wild = (bumps(x + 400, z - 90, 95) * 20 + bumps(x, z, 47) * 7 - 7) + rough;
  const k = smooth(46, 150, far);
  const y = near + (wild - near * 0.6) * k + hillAt(x, z);
  const lake = lakeAt(x, z);
  return { y: lake.deep ? y + (lake.y - 2.2 - y) * smooth(0, 1, lake.deep) : y, far, metres, offset, route: best.route };
}

/** The country as one net of points. Beside the road it lies a little lower, there the verge covers it. */
export function buildLand(material: THREE.Material, tile: number): void {
  const places = Array.from({ length: Math.ceil(TRACK_LENGTH / 10) }, (_, i) => pointAt(i * 10));
  const xs = places.map(({ x }) => x);
  const zs = places.map(({ z }) => z);
  const [x0, z0] = [Math.min(...xs) - AROUND, Math.min(...zs) - AROUND];
  const [nx, nz] = [Math.ceil((Math.max(...xs) + AROUND - x0) / CELL), Math.ceil((Math.max(...zs) + AROUND - z0) / CELL)];
  const position = new Float32Array((nx + 1) * (nz + 1) * 3);
  const uv = new Float32Array((nx + 1) * (nz + 1) * 2);
  for (let k = 0, n = 0; k <= nz; k++) for (let i = 0; i <= nx; i++, n++) {
    const [x, z] = [x0 + i * CELL, z0 + k * CELL];
    const { y, far, metres, offset, route } = landAt(x, z);
    const outer = rim(metres, Math.sign(offset) || 1, route);
    const under = smooth(outer.aside + VERGE - 2, outer.aside + VERGE - 12, far);
    const pit = !route && ((canyonAt(metres, 5) && far < outer.aside + VERGE - 5) || Math.abs(offset) < pondAt(metres, 5) + 4 * Math.sign(pondAt(metres, 5))) ? DEEP + 5 : 0;
    const other = route ? otherRoad(x, z, route) : null; // where a way leaves the main road it can lie higher
    const low = Math.min(y - under * (2 + outer.up), other && other.gap < CELL * 1.4 ? other.y - 1.5 : Infinity);
    position.set([x, low - pit - cutAt(x, z), z], n * 3);
    uv.set([x / tile, -z / tile], n * 2);
  }
  // Several pieces, so the renderer can leave out what is behind the camera.
  const PART = 24;
  for (let kk = 0; kk < nz; kk += PART) for (let ii = 0; ii < nx; ii += PART) {
    const index: number[] = [];
    for (let k = kk; k < Math.min(nz, kk + PART); k++) for (let i = ii; i < Math.min(nx, ii + PART); i++) {
      const a = k * (nx + 1) + i;
      index.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2);
    }
    const mesh = add(new THREE.Mesh(partOf(position, uv, index), material));
    mesh.receiveShadow = true;
  }
}

/** Takes only the points that are used. */
function partOf(position: Float32Array, uv: Float32Array, index: readonly number[]): THREE.BufferGeometry {
  const places = new Map<number, number>();
  const [p, t]: [number[], number[]] = [[], []];
  const order = index.map((i) => {
    const known = places.get(i);
    if (known !== undefined) return known;
    places.set(i, places.size);
    p.push(position[i * 3] as number, position[i * 3 + 1] as number, position[i * 3 + 2] as number);
    t.push(uv[i * 2] as number, uv[i * 2 + 1] as number);
    return places.size - 1;
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2));
  geometry.setIndex(order);
  geometry.computeVertexNormals();
  return geometry;
}

/** Ground from under every road outwards: a low bank behind the bumper, then down or up to the country. It gives way where another road goes through. */
export function buildVerges(material: THREE.Material, tile: number, bank = 0.9): void {
  for (const road of groundRoads()) for (const side of [-1, 1]) {
    const { route, from, to, scale } = road;
    const rows: number[][] = [];
    const flush = (): void => {
      if (rows.length > 1) strip(rows, side, material, tile);
      rows.length = 0;
    };
    for (let metres = from; metres <= to; metres += 3 * scale) {
      const p = pointAt(metres, route);
      if (!route && canyonAt(metres)) {
        flush();
        continue;
      }
      const { aside, up } = rim(metres, side, route);
      const wide = aside + BUMPER * 0.5;
      const loop = squeezeAt(metres, route) > 0;
      const row: number[] = [];
      const at = (offset: number, height: number): void => {
        const [x, z] = [p.x - p.tz * side * offset, p.z + p.tx * side * offset];
        const other = offset > wide && routeCount() > 1 ? otherRoad(x, z, route) : null;
        const free = other && other.gap < 3 ? Math.min(p.y + height, other.y - 0.35) : p.y + height;
        row.push(x, offset > wide && underSpiral(x, z, height + 1.5) ? Math.min(free, p.y - 0.8) : free, z);
      };
      const outside = (offset: number): number => landAt(p.x - p.tz * side * offset, p.z + p.tx * side * offset).y - p.y;
      const heap = bank * (0.55 + bumps(metres, side * 50, 9) * 0.9) * (loop ? 0.2 : 1);
      at(loop ? -1 : route ? 0 : pondAt(metres) + 3, -0.14);
      at(wide, -0.14);
      at(wide + 0.1, up ? up - 0.1 : -0.1);
      at(wide + 2, up + heap);
      // On a lake there is only a bank of snow between the way and the ice.
      const further = route && lakeAt(p.x, p.z).deep ? [[4, heap * 0.8], [6.5, -0.2], [9, -1.2], [11, -2]] : [
        [5, up + heap * 0.7], [11, Math.max(outside(wide + 11), up - 0.2) * 0.5 + up * 0.5], [19, outside(wide + 19)], [VERGE, outside(wide + VERGE) - 0.7]];
      for (const [far = 0, high = 0] of further) at(wide + far, high);
      rows.push(row);
      if (rows.length > 34) {
        const last = rows[rows.length - 1] as number[];
        flush();
        rows.push(last);
      }
    }
    flush();
  }
}

function strip(rows: readonly number[][], side: number, material: THREE.Material, tile: number): void {
  const n = (rows[0] as number[]).length / 3;
  const position = rows.flat();
  const index: number[] = [];
  for (let i = 0; i < rows.length - 1; i++) for (let k = 0; k < n - 1; k++) {
    const a = i * n + k;
    if (side > 0) index.push(a, a + 1, a + n, a + 1, a + n + 1, a + n);
    else index.push(a, a + n, a + 1, a + 1, a + n, a + n + 1);
  }
  const uv: number[] = [];
  for (let i = 0; i < position.length; i += 3) uv.push((position[i] as number) / tile, -(position[i + 2] as number) / tile);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const mesh = add(new THREE.Mesh(geometry, material));
  mesh.receiveShadow = true;
}

/** Half width of the surface of a road, walls not counted. */
export const roadEdge = (metres: number, route = 0): number => halfAt(metres, route) + LIP;
