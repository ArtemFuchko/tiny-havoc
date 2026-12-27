import * as THREE from 'three';
import { add } from '../maps/world';
import { even, field, surfaceOf, type Point } from './contour';
import { LIFT, bridges, dashes, plan, townGround } from './layout';
import { layEdge, layGround, type Rib } from './pave';
import type { Road } from './plans';
import { hillAt, islandOf } from './roads';
import { theme } from './theme';

// The ground of a town: streets with kerbs, the river in its bed, the square and the land between them. The plots have a ground of their own, see `lawn`.
export const [WATER_LEVEL, BED] = [LIFT - 0.34, LIFT - 1.1];
const KERB: readonly Rib[] = [[0, -0.02, 0], [0.03, 0.15, 0.24], [0.1, LIFT + 0.07, 0.3], [0.56, LIFT + 0.07, 0.92], [0.66, LIFT - 0.02, 1]];
/** Around the rink on the square. */
const RIM: readonly Rib[] = [[-0.12, LIFT + 0.05, 0], [-0.08, LIFT + 0.34, 0.25], [0.02, LIFT + 0.42, 0.45], [0.34, LIFT + 0.42, 0.85], [0.46, LIFT, 1]];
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
  const { fine } = plan();
  const outside = ({ x, z }: Point): boolean => x < fine.x + 0.6 || x > fine.x + fine.wide - 0.6 || z < fine.z + 0.6 || z > fine.z + fine.deep - 0.6;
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
  const now = plan();
  const { landTile } = theme();
  const [rings, sides] = [12, 40];
  const [position, uv, index]: [number[], number[], number[]] = [[], [], []];
  for (let r = 0; r <= rings; r++) for (let s = 0; s <= sides; s++) {
    const a = (s / sides) * Math.PI * 2;
    const [px, pz] = [x + (Math.cos(a) * round * r) / rings, z + (Math.sin(a) * round * r) / rings];
    position.push(px, LIFT + hillAt(now, px, pz), pz);
    uv.push(px / landTile, -pz / landTile);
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

/** Stones of an edge do not stick out of the planks of a bridge. */
const besideBridges = (p: Point): boolean => bridges().every(({ x, z, turn }) => {
  const [sin, cos] = [Math.sin((turn * Math.PI) / 180), Math.cos((turn * Math.PI) / 180)];
  return Math.abs((p.x - x) * cos - (p.z - z) * sin) > 5.7 || Math.abs((p.x - x) * sin + (p.z - z) * cos) > 4.5;
});

/** Everything of a town that never changes. */
export function buildStreets(): void {
  const { streets, grass, water } = townGround();
  const { square, outer, river, hills, zebras, fine: { x, z, wide, deep } } = plan();
  const look = theme();
  const [land, asphalt, stones, ice, bank] = [look.land(), look.asphalt(), look.kerb(), look.water(), look.bank()];
  layGround(asphalt, streets, 0, 12);
  layGround(land, grass, LIFT, look.landTile);
  layGround(ice, water, WATER_LEVEL, 9);
  layEdge(stones, streets.lines.map((line) => even(line, 1)), KERB, 4.6, 0, 0, besideBridges);
  layEdge(bank, water.lines.map((line) => even(line, 1)), BANK, 4, 0, 0, besideBridges);
  // The square inside the roundabout: a ring of grass or snow, then stones.
  const round = islandOf(plan()) - 1.6;
  const triangles = Array.from({ length: 48 }, (_, i) => [i, i + 1].map((k) => (k / 48) * Math.PI * 2)).flatMap(([a = 0, b = 0]) => [square.x, square.z, square.x + Math.cos(b) * round, square.z + Math.sin(b) * round, square.x + Math.cos(a) * round, square.z + Math.sin(a) * round]);
  layGround(look.square(), { triangles, lines: [] }, LIFT + 0.04, look.squareTile);
  if (look.rink) {
    const { dx, dz, round: r } = look.rink;
    const edge = surfaceOf(field(square.x + dx - r - 1, square.z + dz - r - 1, 0.5, (r + 1) * 4, (r + 1) * 4, (px, pz) => Math.hypot(px - square.x - dx, pz - square.z - dz) - r));
    layGround(ice, edge, LIFT + 0.08, 9);
    layEdge(bank, edge.lines.map((line) => even(line, 0.8)), RIM, 4);
  }
  // Beyond the fine ground: meadows up to the horizon, with bands for the streets and the river.
  const far = 420;
  const rect = (x0: number, x1: number, z0: number, z1: number): number[] => [x0, z0, x0, z1, x1, z0, x1, z0, x0, z1, x1, z1];
  layGround(land, { triangles: [...rect(-far, far, -far, z), ...rect(-far, far, z + deep, far), ...rect(-far, x, z, z + deep), ...rect(x + wide, far, z, z + deep)], lines: [] }, LIFT, look.landTile);
  hills.forEach(([hx, hz, r]) => hill(land, hx, hz, r));
  band(stones, outer, 0.4, LIFT + 0.03, 4.6);
  band(asphalt, outer, 0, LIFT + 0.06, 12);
  band(bank, river, 0.4, LIFT + 0.03, 4);
  band(ice, river, 0, LIFT + 0.06, 9);
  strokes(dashes().map((dash) => ({ ...dash, long: 2, wide: 0.24 })), 0.012);
  // Striped ways over the streets that lead to the square.
  strokes(zebras.flatMap(([cx, cz, across]) => [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((k) => (across ? { x: cx + k * 1.15, z: cz, long: 0.66, wide: 2.6 } : { x: cx, z: cz + k * 1.15, long: 2.6, wide: 0.66 }))), 0.014);
}
