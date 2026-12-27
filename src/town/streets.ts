import * as THREE from 'three';
import { ground } from '../maps/ground';
import { add } from '../maps/world';
import { even, type Point } from './contour';
import { LIFT, SQUARE, dashes, townGround } from './layout';
import { layEdge, layGround, type Rib } from './pave';
import { FINE, HILLS, ISLAND, OUTER, RIVER, hillAt, type Road } from './roads';

// The ground of the town: streets with kerbs, the river in its bed, the square and the grass between them. The plots have a ground of their own, see `lawn`.
export const [WATER_LEVEL, BED] = [LIFT - 0.34, LIFT - 1.1];
export const looksOf = { // the same everywhere, so nobody sees where a plot ends
  grass: () => ground('y_grass', { roughness: 0.95, relief: 0.8, color: '#e2ecd6' }),
  water: () => ground('y_water', { roughness: 0.16, relief: 0.5, shine: 0.9 }),
  bank: () => ground('y_bank', { roughness: 0.85, relief: 0.9 }),
};
export const GRASS_TILE = 9;
/** The land of the plots is a little lighter, so the town looks like a patchwork from above. */
export const plotGrass = (): THREE.Material => ground('y_grass', { roughness: 0.95, relief: 0.8, color: '#fbf6c8' });
const KERB: readonly Rib[] = [[0, -0.02, 0], [0.03, 0.15, 0.24], [0.1, LIFT + 0.07, 0.3], [0.56, LIFT + 0.07, 0.92], [0.66, LIFT - 0.02, 1]];
/** From the grass down into the water. */
export const BANK: readonly Rib[] = [[-0.34, BED, 0.1], [-0.16, WATER_LEVEL + 0.1, 0.3], [-0.02, LIFT + 0.07, 0.5], [0.24, LIFT + 0.07, 0.8], [0.36, LIFT - 0.03, 1]];

const paint = (color: string): THREE.MeshStandardMaterial => new THREE.MeshStandardMaterial({ color, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 });
/** Flat strokes of paint, all in one draw call. */
function strokes(list: readonly { x: number; z: number; long: number; wide: number; turn?: number }[], y: number): void {
  const mesh = add(new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), paint('#f6f1e6'), list.length));
  const [matrix, turned] = [new THREE.Matrix4(), new THREE.Quaternion()];
  list.forEach(({ x, z, long, wide, turn = 0 }, i) => mesh.setMatrixAt(i, matrix.compose(new THREE.Vector3(x, y, z), turned.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -turn), new THREE.Vector3(long, 0.02, wide))));
  mesh.receiveShadow = true;
}
/** White corners of a parking place where a garage may be built, for plots that are still empty. */
export function markPlace(x: number, z: number, wide: number, deep: number, y: number): void {
  strokes([{ x, z: z - deep / 2, long: wide, wide: 0.18 }, { x, z: z + deep / 2, long: wide, wide: 0.18 }, { x: x - wide / 2, z, long: 0.18, wide: deep }, { x: x + wide / 2, z, long: 0.18, wide: deep }], y);
}

/** A road or a river far out, where nobody looks closely: a band on the grass. */
function band(material: THREE.Material, { points, half }: Road, wide: number, y: number, tile: number): void {
  const outside = ({ x, z }: Point): boolean => x < FINE.x + 0.6 || x > FINE.x + FINE.wide - 0.6 || z < FINE.z + 0.6 || z > FINE.z + FINE.deep - 0.6;
  const triangles: number[] = [];
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i], points[i + 1]] as [Point, Point];
    if (!outside(a) && !outside(b)) continue;
    const side = (p: Point, q: Point, r: Point): readonly [number, number, number, number] => {
      const far = Math.hypot(r.x - q.x, r.z - q.z) || 1;
      const [nx, nz] = [(-(r.z - q.z) / far) * (half + wide), ((r.x - q.x) / far) * (half + wide)];
      return [p.x + nx, p.z + nz, p.x - nx, p.z - nz];
    };
    const [ax, az, cx, cz] = side(a, points[Math.max(0, i - 1)] as Point, b);
    const [bx, bz, dx, dz] = side(b, a, points[Math.min(points.length - 1, i + 2)] as Point);
    triangles.push(ax, az, bx, bz, cx, cz, cx, cz, bx, bz, dx, dz);
  }
  layGround(material, { triangles, lines: [] }, y, tile);
}

function hill(material: THREE.Material, x: number, z: number, round: number): void {
  const [rings, sides] = [12, 40];
  const [position, uv, index]: [number[], number[], number[]] = [[], [], []];
  for (let r = 0; r <= rings; r++) for (let s = 0; s <= sides; s++) {
    const a = (s / sides) * Math.PI * 2;
    const [px, pz] = [x + (Math.cos(a) * round * r) / rings, z + (Math.sin(a) * round * r) / rings];
    position.push(px, LIFT + hillAt(px, pz), pz);
    uv.push(px / GRASS_TILE, -pz / GRASS_TILE);
    if (r === rings || s === sides) continue;
    const n = r * (sides + 1) + s;
    index.push(n, n + 1, n + sides + 1, n + 1, n + sides + 2, n + sides + 1);
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  shape.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  shape.setIndex(index);
  shape.computeVertexNormals();
  add(new THREE.Mesh(shape, material)).receiveShadow = true;
}

/** Everything that never changes. */
export function buildStreets(): void {
  const { streets, grass, water } = townGround();
  const looks = { grass: looksOf.grass(), water: looksOf.water(), asphalt: ground('g_asphalt', { roughness: 0.95, relief: 0.6, color: '#dcd8e2' }), stones: ground('g_kerb', { roughness: 0.6, relief: 0.8 }), paving: ground('y_paving', { roughness: 0.85, relief: 0.9 }) };
  layGround(looks.asphalt, streets, 0, 12);
  layGround(looks.grass, grass, LIFT, GRASS_TILE);
  layGround(looks.water, water, WATER_LEVEL, 9);
  layEdge(looks.stones, streets.lines.map((line) => even(line, 1)), KERB, 4.6);
  layEdge(looksOf.bank(), water.lines.map((line) => even(line, 1)), BANK, 4);
  // The square inside the roundabout: a ring of grass, then stones.
  const disc = (round: number, y: number, look: THREE.Material, tile: number): void => {
    const triangles = Array.from({ length: 48 }, (_, i) => [i, i + 1].map((k) => (k / 48) * Math.PI * 2)).flatMap(([a = 0, b = 0]) => [SQUARE.x, SQUARE.z, SQUARE.x + Math.cos(b) * round, SQUARE.z + Math.sin(b) * round, SQUARE.x + Math.cos(a) * round, SQUARE.z + Math.sin(a) * round]);
    layGround(look, { triangles, lines: [] }, y, tile);
  };
  disc(ISLAND - 1.6, LIFT + 0.04, looks.paving, 4);
  // Beyond the fine ground: meadows up to the horizon, with bands for the streets and the river.
  const { x, z, wide, deep } = FINE;
  const far = 420;
  const rect = (x0: number, x1: number, z0: number, z1: number): number[] => [x0, z0, x0, z1, x1, z0, x1, z0, x0, z1, x1, z1];
  layGround(looks.grass, { triangles: [...rect(-far, far, -far, z), ...rect(-far, far, z + deep, far), ...rect(-far, x, z, z + deep), ...rect(x + wide, far, z, z + deep)], lines: [] }, LIFT, GRASS_TILE);
  HILLS.forEach(([hx, hz, round]) => hill(looks.grass, hx, hz, round));
  band(looks.stones, OUTER, 0.4, LIFT + 0.03, 4.6);
  band(looks.asphalt, OUTER, 0, LIFT + 0.06, 12);
  band(looksOf.bank(), RIVER, 0.4, LIFT + 0.03, 4);
  band(looks.water, RIVER, 0, LIFT + 0.06, 9);
  strokes(dashes().map((dash) => ({ ...dash, long: 2, wide: 0.24 })), 0.012);
  // Striped ways over the streets that lead to the square.
  const { x: sx, z: sz } = SQUARE;
  const zebra = ([[sx - 21.5, sz, 0], [sx + 21.5, sz, 0], [sx + 0.7, sz - 21.5, 1]] as const).flatMap(([cx, cz, across]) => [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((k) => (across ? { x: cx + k * 1.15, z: cz, long: 0.66, wide: 2.6 } : { x: cx, z: cz + k * 1.15, long: 2.6, wide: 0.66 })));
  strokes(zebra, 0.014);
}
