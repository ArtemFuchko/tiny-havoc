import * as THREE from 'three';
import { clamp } from '../../core/math';
import { RAIL, pointAt, routeCount, routeInfo, type TrackSample } from '../track';
import { add } from '../world';
import { snowPicture } from './surfaces';

// Snow around the roads: a height for every place. Roads lie in it, on it, and once inside it.
const BELOW = 0.5; // the snow ends this much under the road
export const LAND = { left: -336, right: 336, back: -140, front: 156 };
export const CROSSING = { low: 145.5, high: 831.5 }; // where the two roads meet on the map
export const TUNNEL = { from: CROSSING.low - 45, to: CROSSING.low + 45, half: RAIL + 1.4, spring: 3, top: 14.4 };
export const HOLE = { half: 13.5, side: RAIL + 1.6 }; // opening in the roof, under the jump
export const DRAIN = { left: -229, right: -195, back: -46, front: 58, floor: -15 };
/** Street lamps: place and where the arm looks, in degrees. Snow under them is warm. */
export const LAMPS = [
  [-150, 132, 90], [-30, 128, 90], [92, 134, 90], [226, 134, 90], [-296, 60, 0], [306, 10, 180],
  [-70, -126, -90], [40, -122, -90], [282, -120, -90], [-215, -128, -90], [170, 34, 0], [-168, -30, 0],
] as const;
export const PUDDLE = { at: 1159.5, half: 11.5, side: 27 };

const smooth = (a: number, b: number, x: number): number => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const hash = (i: number, k: number): number => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
/** Soft bumps between 0 and 1. */
export function bumps(x: number, z: number, size: number): number {
  const [u, v] = [x / size, z / size];
  const [i, k] = [Math.floor(u), Math.floor(v)];
  const [a, b] = [smooth(0, 1, u - i), smooth(0, 1, v - k)];
  const low = hash(i, k) * (1 - a) + hash(i + 1, k) * a;
  return low * (1 - b) + (hash(i, k + 1) * (1 - a) + hash(i + 1, k + 1) * a) * b;
}

/** Place on the map as metres along a straight piece of road and metres to its right. */
export const beside = (x: number, z: number, p: TrackSample): readonly [along: number, offset: number] => [(x - p.x) * p.tx + (z - p.z) * p.tz, (z - p.z) * p.tx - (x - p.x) * p.tz];

interface Bed { x: number; z: number; y: number; reach: number; fall: number; inside: boolean }
let beds: Bed[] = [];
let low: TrackSample;
let puddle: TrackSample;

/** Collects the roads of the current plan; everything below needs it. */
export function layBeds(): void {
  low = pointAt(CROSSING.low);
  puddle = pointAt(PUDDLE.at);
  beds = [];
  for (let route = 0; route < routeCount(); route++) {
    const { from, to, half, open } = routeInfo(route);
    const reach = route ? half + (open ? 1 : 3) : RAIL + 1.5;
    for (let metres = from; metres < to; metres += 3) {
      const p = pointAt(metres, route);
      if (!p.solid || (open && route && p.z > DRAIN.back && p.z < DRAIN.front)) continue;
      const inside = !route && metres > TUNNEL.from - 30 && metres < TUNNEL.to + 30;
      beds.push({ x: p.x, z: p.z, y: p.y - BELOW, reach, fall: open && route ? 2 : 0.85, inside });
    }
  }
}

/** Height of the snow. `roof`: what lies on top of the tunnel instead of the road inside it. */
export function snowAt(x: number, z: number, roof = false): number {
  const [along, offset] = beside(x, z, low);
  const under = Math.abs(along) < TUNNEL.to - CROSSING.low;
  if (under && !roof && Math.abs(offset) < TUNNEL.half + 4.4) return low.y - BELOW;
  const rough = bumps(x, z, 34) * 2.6 + bumps(x + 90, z, 11) * 1.1;
  let height = Math.max(-0.4 + rough, 25 * smooth(96, 44, Math.hypot(x, z)) - 1 + rough);
  let cut = Infinity;
  for (const bed of beds) {
    if (Math.abs(x - bed.x) > 60 || Math.abs(z - bed.z) > 60) continue;
    const away = Math.max(0, Math.hypot(x - bed.x, z - bed.z) - bed.reach);
    if (away > 40 || (under && bed.inside)) continue;
    height = Math.max(height, bed.y - away * bed.fall);
    cut = Math.min(cut, bed.y + away * (bed.inside ? 1.9 : 1.1) + rough * Math.min(1, away / 8) * 0.7);
  }
  height = Math.min(height, cut);
  const [a, o] = beside(x, z, puddle);
  if (Math.abs(a) < PUDDLE.half + 1 && Math.abs(o) < PUDDLE.side) height = Math.min(height, -1.2);
  const out = Math.max(DRAIN.left - x, x - DRAIN.right, DRAIN.back - z, z - DRAIN.front);
  return out < 4 ? Math.min(height, DRAIN.floor + Math.max(0, out) * 8) : height;
}

/** Grid of quads over a height; also used for the roof of the tunnel. */
export function blanket(columns: number, rows: number, place: (u: number, v: number) => readonly [x: number, y: number, z: number], material: THREE.Material): THREE.Mesh {
  const position: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  for (let k = 0; k <= rows; k++) {
    for (let i = 0; i <= columns; i++) {
      const [x, y, z] = place(i / columns, k / rows);
      position.push(x, y, z);
      uv.push(x / 46, z / 46);
      if (i === columns || k === rows) continue;
      const a = k * (columns + 1) + i;
      index.push(a, a + columns + 1, a + 1, a + 1, a + columns + 1, a + columns + 2);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  shade(geometry);
  const mesh = add(new THREE.Mesh(geometry, material));
  mesh.receiveShadow = true;
  return mesh;
}

/** Steep snow and deep places are blue, flat snow is white. */
function shade(geometry: THREE.BufferGeometry): void {
  const normal = geometry.getAttribute('normal');
  const position = geometry.getAttribute('position');
  const [white, blue, warm] = [new THREE.Color('#ffffff'), new THREE.Color('#86a8f2'), new THREE.Color('#ffd9a0')];
  const color = new Float32Array(normal.count * 3);
  for (let i = 0; i < normal.count; i++) {
    const steep = smooth(0.95, 0.45, normal.getY(i));
    const deep = smooth(1, -8, position.getY(i));
    const lamp = LAMPS.reduce((most, [x, z, turn]) => {
      const a = (turn * Math.PI) / 180;
      return Math.max(most, smooth(46, 6, Math.hypot(position.getX(i) - x - Math.cos(a) * 16, position.getZ(i) - z + Math.sin(a) * 16)));
    }, 0);
    white.clone().lerp(blue, Math.max(steep * 0.85, deep)).lerp(warm, lamp * 0.7).toArray(color, i * 3);
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(color, 3));
}

export const snowCover = (): THREE.MeshLambertMaterial => new THREE.MeshLambertMaterial({ map: snowPicture(), vertexColors: true });

export function buildGround(snow: THREE.Material): void {
  const { left, right, back, front } = LAND;
  const PIECES = 6; // so the renderer can leave out what is behind the camera
  for (let i = 0; i < PIECES; i++) {
    const [x0, w] = [left + ((right - left) * i) / PIECES, (right - left) / PIECES];
    blanket(Math.round(w / 3.5), Math.round((front - back) / 3.5), (u, v) => {
      const [x, z] = [x0 + u * w, back + v * (front - back)];
      return [x, snowAt(x, z), z];
    }, snow);
  }
}

