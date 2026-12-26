import * as THREE from 'three';
import { clamp } from '../../core/math';
import { WALL_WAY, mainHalf, shiftAt, squeezeAt, wallAt } from '../curls';
import { TRACK_LENGTH, plan, pointAt, type TrackSample } from '../track';
import { add } from '../world';

// Open country around a long track: hills far away, level ground beside the road, a plateau behind every wall and a canyon under every jump.
export const LIP = 1.4; // the road goes on this much beyond the middle of the outermost car
export const BUMPER = 2.2; // width of what stands beside the road
const DEEP = 9; // metres down to the water in a canyon
const VERGE = 27; // metres of ground that follow the road on each side
const CELL = 7;
const AROUND = 330; // metres of country beyond the road

export const smooth = (a: number, b: number, x: number): number => {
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
export function rim(metres: number, side: number): { aside: number; up: number } {
  const share = wallAt(metres, side);
  const flat = mainHalf(metres) + LIP;
  if (!share) return { aside: flat + shiftAt(metres), up: 0 };
  // The same bend as the wall itself, only partly grown.
  const lean = share * WALL_WAY.steep;
  const long = WALL_WAY.foot + share * WALL_WAY.reach + LIP;
  const bend = Math.min(long, lean * WALL_WAY.radius);
  const at = bend / WALL_WAY.radius;
  const rest = long - bend;
  return { aside: mainHalf(metres) - WALL_WAY.foot + WALL_WAY.radius * Math.sin(at) + rest * Math.cos(at), up: WALL_WAY.radius * (1 - Math.cos(at)) + rest * Math.sin(at) };
}

interface Mark { p: TrackSample; metres: number }
let marks: Mark[] = [];
export function measureLand(): void {
  marks = [];
  for (let metres = 0; metres < TRACK_LENGTH; metres += 5) marks.push({ p: pointAt(metres), metres });
}

export interface Ground { y: number; far: number; metres: number; offset: number }
/** Height of the country at a place, and where the nearest road is. */
export function landAt(x: number, z: number): Ground {
  let best = marks[0] as Mark;
  let far = Infinity;
  for (const mark of marks) {
    const d = (x - mark.p.x) ** 2 + (z - mark.p.z) ** 2;
    if (d < far) [far, best] = [d, mark];
  }
  far = Math.sqrt(far);
  const { p } = best;
  const offset = (z - p.z) * p.tx - (x - p.x) * p.tz;
  const metres = best.metres + (x - p.x) * p.tx + (z - p.z) * p.tz;
  const top = rim(metres, Math.sign(offset) || 1).up;
  const rough = (bumps(x, z, 26) - 0.5) * 1.6;
  const near = p.y + top + rough * smooth(20, 45, far);
  const wild = (bumps(x + 400, z - 90, 95) * 20 + bumps(x, z, 47) * 7 - 7) + rough;
  const k = smooth(46, 150, far);
  return { y: near + (wild - near * 0.6) * k, far, metres, offset };
}

const canyonAt = (metres: number, room = 0): boolean => plan.jumps.some(({ at, gap }) => metres > at - room && metres < at + gap + room);

/** The country as one net of points. Beside the road it lies a little lower, there the verge covers it. */
export function buildLand(material: THREE.Material, tile: number): void {
  const xs = marks.map(({ p }) => p.x);
  const zs = marks.map(({ p }) => p.z);
  const [x0, z0] = [Math.min(...xs) - AROUND, Math.min(...zs) - AROUND];
  const [nx, nz] = [Math.ceil((Math.max(...xs) + AROUND - x0) / CELL), Math.ceil((Math.max(...zs) + AROUND - z0) / CELL)];
  const position = new Float32Array((nx + 1) * (nz + 1) * 3);
  const uv = new Float32Array((nx + 1) * (nz + 1) * 2);
  for (let k = 0, n = 0; k <= nz; k++) for (let i = 0; i <= nx; i++, n++) {
    const [x, z] = [x0 + i * CELL, z0 + k * CELL];
    const { y, far, metres, offset } = landAt(x, z);
    const outer = rim(metres, Math.sign(offset) || 1);
    const under = smooth(outer.aside + VERGE - 2, outer.aside + VERGE - 12, far);
    const pit = canyonAt(metres, 5) && far < outer.aside + VERGE - 5 ? DEEP + 5 : 0;
    position.set([x, y - under * (2 + outer.up) - pit, z], n * 3);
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

/** Ground from under the road outwards: a low bank behind the bumper, then down or up to the country. */
export function buildVerges(material: THREE.Material, tile: number, bank = 0.9): void {
  for (const side of [-1, 1]) {
    const rows: number[][] = [];
    const flush = (): void => {
      if (rows.length > 1) strip(rows, side, material, tile);
      rows.length = 0;
    };
    for (let metres = 0; metres <= TRACK_LENGTH; metres += 3) {
      const p = pointAt(metres);
      if (canyonAt(metres)) {
        flush();
        continue;
      }
      const { aside, up } = rim(metres, side);
      const wide = aside + BUMPER * 0.5;
      const loop = squeezeAt(metres) > 0;
      const row: number[] = [];
      const at = (offset: number, height: number): void => void row.push(p.x - p.tz * side * offset, p.y + height, p.z + p.tx * side * offset);
      const outside = (offset: number): number => landAt(p.x - p.tz * side * offset, p.z + p.tx * side * offset).y - p.y;
      const heap = bank * (0.55 + bumps(metres, side * 50, 9) * 0.9) * (loop ? 0.2 : 1);
      at(loop ? -1 : 3, -0.14);
      at(wide, -0.14);
      at(wide + 0.1, up ? up - 0.1 : -0.1);
      at(wide + 2, up + heap);
      at(wide + 5, up + heap * 0.7);
      at(wide + 11, Math.max(outside(wide + 11), up - 0.2) * 0.5 + up * 0.5);
      at(wide + 19, outside(wide + 19));
      at(wide + VERGE, outside(wide + VERGE) - 0.7);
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

/** Steep sides and the water of every canyon. */
export function buildCanyons(cliff: THREE.Material, water: THREE.Material, tile: number): void {
  for (const { at, gap } of plan.jumps) {
    const reach = rim(at, 1).aside + VERGE;
    const corner = (metres: number, offset: number, up: number): THREE.Vector3 => {
      const p = pointAt(metres);
      return new THREE.Vector3(p.x - p.tz * offset, p.y + up, p.z + p.tx * offset);
    };
    const face = (a: THREE.Vector3, b: THREE.Vector3, top: number): void => {
      const N = 10;
      const position: number[] = [];
      const uv: number[] = [];
      const index: number[] = [];
      for (let i = 0; i <= N; i++) {
        const p = a.clone().lerp(b, i / N);
        const out = Math.sin(i * 2.1) * 0.5;
        position.push(p.x, p.y + top, p.z, p.x + out, p.y - DEEP - 1, p.z + out);
        const u = (a.distanceTo(b) * i) / N / tile;
        uv.push(u, (DEEP + 1) / tile, u, 0);
        if (i < N) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
      geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      geometry.setIndex(index);
      geometry.computeVertexNormals();
      add(new THREE.Mesh(geometry, cliff)).receiveShadow = true;
    };
    const base = pointAt(at).y - pointAt(at - 20).y; // without the ramp
    const [a, b] = [at, at + gap];
    const level = (metres: number, offset: number): THREE.Vector3 => corner(metres, offset, metres === at ? -base : 0);
    face(level(a, -reach), level(a, reach), 0.6);
    face(level(b, reach), level(b, -reach), 0.6);
    face(level(a, reach), level(b, reach), 0.6);
    face(level(b, -reach), level(a, -reach), 0.6);
    const middle = pointAt(at + gap / 2);
    const lake = add(new THREE.Mesh(new THREE.PlaneGeometry(gap + 2, reach * 2).rotateX(-Math.PI / 2), water));
    lake.position.set(middle.x, middle.y - DEEP, middle.z);
    lake.rotation.y = Math.atan2(-middle.tz, middle.tx);
  }
}

/** Half width of the road surface, walls not counted. */
export const roadEdge = (metres: number): number => mainHalf(metres) + LIP;
