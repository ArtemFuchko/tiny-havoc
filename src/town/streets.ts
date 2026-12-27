import * as THREE from 'three';
import { ground } from '../maps/ground';
import { add } from '../maps/world';
import { BLOCKS, CROSSINGS, DASHES, DEEP, EDGE, KERB, LIFT, PAVEMENT, SQUARE, STREET, WIDE, lots } from './layout';
import { GARAGE, PARKING, SIZE } from './places';

// The ground of the town: asphalt everywhere, blocks with kerbs lie on it, their pavements and lawns on top.
interface Field { x: number; z: number; wide: number; deep: number; round: number }

/** Boxes of one material in one draw call: [x, y, z, width, height, depth]. */
function boxes(material: THREE.Material, list: readonly (readonly [number, number, number, number, number, number])[], shadow = true): THREE.InstancedMesh {
  const mesh = add(new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), material, list.length));
  list.forEach(([x, y, z, w, h, d], i) => mesh.setMatrixAt(i, new THREE.Matrix4().makeScale(w, h, d).setPosition(x, y, z)));
  mesh.castShadow = shadow;
  mesh.receiveShadow = true;
  return mesh;
}

/** Outline of a field with round corners, clockwise from above. */
function outline({ x, z, wide, deep, round }: Field, inwards = 0): THREE.Vector2[] {
  const [w, d, r] = [wide / 2 - inwards, deep / 2 - inwards, Math.max(0.05, round - inwards)];
  const points: THREE.Vector2[] = [];
  for (const [i, [cx, cz]] of ([[w - r, d - r], [-w + r, d - r], [-w + r, -d + r], [w - r, -d + r]] as const).entries()) {
    for (let k = 0; k <= 6; k++) {
      const a = ((i + k / 6) * Math.PI) / 2;
      points.push(new THREE.Vector2(x + cx + Math.cos(a) * r, z + cz + Math.sin(a) * r));
    }
  }
  return points;
}

/** A level surface, its picture repeats every `tile` metres. */
function lay(material: THREE.Material, fields: readonly Field[], y: number, tile: number, hole?: (field: Field) => Field): void {
  const shapes = fields.map((field) => {
    const shape = new THREE.Shape(outline(field));
    if (hole) shape.holes.push(new THREE.Path(outline(hole(field)).reverse()));
    return shape;
  });
  const geometry = new THREE.ShapeGeometry(shapes, 1).scale(1, -1, 1).rotateX(-Math.PI / 2); // the plan is drawn with z down
  const [position, uv] = [geometry.getAttribute('position'), geometry.getAttribute('uv')];
  for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i) / tile, -position.getZ(i) / tile);
  const index = geometry.getIndex();
  if (index) for (let i = 0; i < index.count; i += 3) { // mirrored, so every face is turned around
    const a = index.getX(i);
    index.setX(i, index.getX(i + 1));
    index.setX(i + 1, a);
  }
  geometry.computeVertexNormals();
  const mesh = add(new THREE.Mesh(geometry, material));
  mesh.position.y = y;
  mesh.receiveShadow = true;
}

/** Red and white stones around a field. `outside` when the street lies inside of it. */
function kerb(material: THREE.Material, field: Field, high: number, outside = false): void {
  const line = outline(field);
  const position: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  const side = outside ? -1 : 1;
  const ribs = [[0, 0, 0], [0.03, high * 0.8, 0.24], [0.09, high + 0.015, 0.34], [KERB, high + 0.015, 1]] as const; // inwards, up, across the picture
  const long = line.reduce((sum, p, i) => sum + p.distanceTo(line[(i + 1) % line.length] as THREE.Vector2), 0);
  const scale = Math.round(long / 4.6) / long; // whole pictures, so the ends meet
  let way = 0;
  for (let i = 0; i <= line.length; i++) {
    const p = line[i % line.length] as THREE.Vector2;
    const before = line[(i - 1 + line.length) % line.length] as THREE.Vector2;
    const after = line[(i + 1) % line.length] as THREE.Vector2;
    if (i) way += p.distanceTo(before);
    const along = after.clone().sub(before).normalize();
    for (const [inwards, up, u] of ribs) {
      position.push(p.x - along.y * inwards * side, up, p.y + along.x * inwards * side);
      uv.push(u, way * scale);
    }
    if (i === line.length) break;
    for (let k = 0; k < 3; k++) {
      const a = i * 4 + k;
      const quad = [a, a + 1, a + 4, a + 1, a + 5, a + 4];
      index.push(...(outside ? quad.reverse() : quad));
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const mesh = add(new THREE.Mesh(geometry, material));
  mesh.receiveShadow = true;
}

const paint = (color: string): THREE.MeshStandardMaterial => new THREE.MeshStandardMaterial({ color, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 });

/** White corners of a parking place where a garage may be built, for plots that are still empty. */
export function markPlace(x: number, z: number, wide: number, deep: number, y: number): void {
  const line = 0.18;
  const [w, d] = [wide / 2, deep / 2];
  boxes(paint('#fdf8ec'), [[x, y, z - d, wide, 0.02, line], [x, y, z + d, wide, 0.02, line], [x - w, y, z, line, 0.02, deep], [x + w, y, z, line, 0.02, deep]], false);
}

const pavement = (): THREE.Material => ground('y_paving', { roughness: 0.85, relief: 0.9 });
/** The way from every gate to the street. Garages move when land has been bought. */
export function layDrives(): void {
  const end = SIZE.x / 2 + 0.2;
  lay(pavement(), lots().map(({ x, z }) => ({ x: x + (GARAGE.x + 3 + end) / 2, z: z + PARKING.z, wide: end - GARAGE.x - 3, deep: 4.2, round: 0.2 })), LIFT + 0.04, 4);
}

/** Everything that never changes. */
export function buildStreets(): void {
  const asphalt = ground('g_asphalt', { roughness: 0.95, relief: 0.6, color: '#dcd8e2' });
  const grass = ground('y_grass', { roughness: 0.95, relief: 0.8, color: '#e2ecd6' });
  const paving = pavement();
  const stones = ground('g_kerb', { roughness: 0.6, relief: 0.8 });
  lay(asphalt, [{ x: 0, z: 0, wide: EDGE.x * 2 + 4, deep: EDGE.z * 2 + 4, round: 1 }], 0, 12);
  const fields = BLOCKS.map((block): Field => ({ ...block, wide: WIDE, deep: DEEP, round: 3.2 }));
  for (const field of fields) kerb(stones, field, LIFT);
  lay(paving, fields.map((f) => ({ ...f, wide: WIDE - KERB, deep: DEEP - KERB, round: 3 })), LIFT, 4);
  lay(grass, fields.map((f) => ({ ...f, wide: WIDE - 2 * PAVEMENT, deep: DEEP - 2 * PAVEMENT, round: 1.4 })), LIFT + 0.02, 9);
  lay(paving, [{ ...SQUARE, wide: 12.5, deep: 12.5, round: 6.2 }], LIFT + 0.04, 4);
  const land: Field = { x: 0, z: 0, wide: EDGE.x * 2, deep: EDGE.z * 2, round: 6 };
  kerb(stones, land, LIFT, true);
  lay(grass, [{ x: 0, z: 0, wide: 700, deep: 700, round: 10 }], LIFT, 9, () => ({ ...land, wide: land.wide + 2 * KERB, deep: land.deep + 2 * KERB }));
  const white = paint('#f3efe6');
  boxes(white, DASHES.map(([x, z, along]) => [x, 0.012, z, along === 'x' ? 2 : 0.24, 0.02, along === 'z' ? 2 : 0.24]), false);
  boxes(white, CROSSINGS.flatMap(([x, z, along]) => Array.from({ length: 6 }, (_, i) => {
    const out = ((i + 0.5) / 6 - 0.5) * STREET * 0.94;
    return along === 'x' ? [x + out, 0.014, z, 0.72, 0.02, 3.2] as const : [x, 0.014, z + out, 3.2, 0.02, 0.72] as const;
  })), false);
}
