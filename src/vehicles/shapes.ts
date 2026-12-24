import * as THREE from 'three';

// Smooth body geometry. All shapes share one UV layout: the livery texture is projected from above.
export const BODY_LENGTH = 4.5;
export const BODY_WIDTH = 2.6;

/** One slice across the car at `x`: half width, bottom, top. */
export type Station = readonly [x: number, halfWidth: number, bottom: number, top: number];
/** One horizontal slice of the cabin at height `y`. */
export type Layer = readonly [y: number, front: number, rear: number, halfWidth: number];

const RING = 36;
const power = (v: number, p: number): number => Math.sign(v) * Math.abs(v) ** p;

function spline(points: readonly (readonly number[])[], steps: number): number[][] {
  const out: number[][] = [];
  const at = (i: number): readonly number[] => points[Math.max(0, Math.min(points.length - 1, i))] as readonly number[];
  for (let s = 0; s <= steps; s++) {
    const f = (s / steps) * (points.length - 1);
    const i = Math.min(Math.floor(f), points.length - 2);
    const t = f - i;
    out.push(at(i).map((b, k) => {
      const a = at(i - 1)[k] as number;
      const c = at(i + 1)[k] as number;
      const d = at(i + 2)[k] as number;
      return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))) * 0.999;
    }));
  }
  return out;
}

function toGeometry(positions: number[], index: number[]): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  const uv: number[] = [];
  for (let i = 0; i < positions.length; i += 3) {
    uv.push((positions[i] as number) / BODY_LENGTH + 0.5, (positions[i + 2] as number) / BODY_WIDTH + 0.5);
  }
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

/** Lofted shell along the car, from tail to nose. Higher `square` gives boxier corners. */
export function shell(stations: readonly Station[], square: number): THREE.BufferGeometry {
  const slices = spline(stations, 36);
  const positions: number[] = [];
  const index: number[] = [];
  const ring = (x: number, w: number, bottom: number, top: number): void => {
    for (let k = 0; k < RING; k++) {
      const a = (k / RING) * Math.PI * 2;
      positions.push(x, (top + bottom) / 2 + power(Math.sin(a), 2 / square) * ((top - bottom) / 2), power(Math.cos(a), 2 / square) * w);
    }
  };
  // Extra shrinking rings round off the bumpers.
  const cap = (s: number[], dir: number): void => {
    const [x, w, b, t] = s as [number, number, number, number];
    const mid = (b + t) / 2;
    const half = (t - b) / 2;
    const rings = [[0.13, 0.02], [0.13, 0.55], [0.1, 0.84], [0.04, 0.96]].map(([out, k]) => () => ring(x + dir * (out as number), w * (k as number), mid - half * (k as number), mid + half * (k as number)));
    (dir < 0 ? rings : rings.reverse()).forEach((draw) => draw());
  };
  cap(slices[0] as number[], -1);
  slices.forEach(([x, w, b, t]) => ring(x as number, w as number, b as number, t as number));
  cap(slices[slices.length - 1] as number[], 1);
  const rows = positions.length / 3 / RING;
  for (let r = 0; r < rows - 1; r++) {
    for (let k = 0; k < RING; k++) {
      const a = r * RING + k;
      const b = r * RING + ((k + 1) % RING);
      index.push(a, a + RING, b, b, a + RING, b + RING);
    }
  }
  return toGeometry(positions, index);
}

/** Cabin made of stacked slices: glass between the pillars, painted pillars and roof. */
export function cabin(layers: readonly Layer[], roofFrom: number, square = 5): { glass: THREE.BufferGeometry; paint: THREE.BufferGeometry } {
  const around = 56;
  const slices = spline(layers, 12);
  const [y, front, rear] = slices[slices.length - 1] as [number, number, number];
  slices.push([y + 0.03, front - 0.12, rear + 0.12, (slices[slices.length - 1] as number[])[3]! - 0.12]);
  slices.push([y + 0.04, (front + rear) / 2 + 0.01, (front + rear) / 2 - 0.01, 0.01]);
  const positions: number[] = [];
  const glass: number[] = [];
  const paint: number[] = [];
  for (const [h, f, b, w] of slices as [number, number, number, number][]) {
    for (let k = 0; k < around; k++) {
      const a = (k / around) * Math.PI * 2;
      positions.push((f + b) / 2 + power(Math.cos(a), 2 / square) * ((f - b) / 2), h, power(Math.sin(a), 2 / square) * w);
    }
  }
  for (let r = 0; r < slices.length - 1; r++) {
    const roof = ((slices[r] as number[])[0] as number) >= roofFrom;
    for (let k = 0; k < around; k++) {
      const quarter = ((k + 0.5) / around) * 4 % 1; // 0.5 is a corner, 0 is the middle of a side
      const side = Math.round(((k + 0.5) / around) * 4) % 2 === 1;
      const pillar = Math.abs(quarter - 0.5) < 0.12 || (side && (quarter < 0.04 || quarter > 0.96));
      const a = r * around + k;
      const b = r * around + ((k + 1) % around);
      (roof || pillar ? paint : glass).push(a, a + around, b, b, a + around, b + around);
    }
  }
  const whole = toGeometry(positions, [...glass, ...paint]);
  const part = (index: number[]): THREE.BufferGeometry => {
    const g = whole.clone();
    g.setIndex(index);
    return g;
  };
  return { glass: part(glass), paint: part(paint) };
}
