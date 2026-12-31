import { Box3, BufferGeometry, Mesh, Vector3, type BufferAttribute, type InterleavedBufferAttribute, type Object3D } from 'three';

// The body of a car is one shape made of many separate pieces. Those of the cabin, and whatever is mounted on it, are the roof
// that flies off when the car falls to pieces. They are found once when the model is loaded; both halves share its points.
type Zone = readonly [low: number, back: number, front: number]; // metres: pieces that begin above `low` with their middle between the other two
const ZONES: Readonly<Record<string, Zone>> = {
  speedster: [1.28, -1.6, 0.8], tank: [1.75, -1.2, 1], nightrider: [1.26, -1.7, 1.85], drifter: [1.4, -1.75, 0.9],
  pirate: [1.35, -0.95, 1.05], cute: [1.29, -1.75, 0.95], rebel: [1.62, -1.55, 1], military: [1.55, -2.3, 0.85],
};
const WELD = 500; // corners closer than two millimetres are one

export interface Halves { hull: BufferGeometry; roof: BufferGeometry | null }
const known = new WeakMap<BufferGeometry, Halves>();
/** Nothing for a shape that is no body. */
export const halvesOf = (shape: BufferGeometry): Halves | undefined => known.get(shape);

/** The same points with other triangles. */
function part(shape: BufferGeometry, corners: readonly number[], box: Box3): BufferGeometry {
  const geometry = new BufferGeometry();
  for (const [name, points] of Object.entries(shape.attributes)) geometry.setAttribute(name, points as BufferAttribute | InterleavedBufferAttribute);
  geometry.setIndex([...corners]);
  geometry.boundingBox = box;
  return geometry;
}

function split({ geometry, matrixWorld }: Mesh, [low, back, front]: Zone): Halves {
  const { index, attributes: { position } } = geometry;
  if (!index || !position) return { hull: geometry, roof: null };
  const points = Array.from({ length: position.count }, (_, i) => new Vector3().fromBufferAttribute(position, i).applyMatrix4(matrixWorld));
  // Triangles that share a corner belong to one piece.
  const first = new Map<number, number>();
  const parent = points.map(({ x, y, z }, i) => {
    const place = (Math.round(x * WELD) + 4096) * 2 ** 26 + (Math.round(y * WELD) + 4096) * 2 ** 13 + Math.round(z * WELD) + 4096;
    const same = first.get(place);
    if (same === undefined) first.set(place, i);
    return same ?? i;
  });
  const root = (i: number): number => {
    let at = i;
    while (parent[at] !== at) at = parent[at] = parent[parent[at] as number] as number;
    return at;
  };
  for (let i = 0; i < index.count; i += 3) {
    const to = root(index.getX(i));
    parent[root(index.getX(i + 1))] = to;
    parent[root(index.getX(i + 2))] = to;
  }
  const boxes = new Map<number, Box3>();
  for (let i = 0; i < index.count; i++) {
    const corner = index.getX(i);
    const piece = root(corner);
    const box = boxes.get(piece) ?? new Box3();
    boxes.set(piece, box.expandByPoint(points[corner] as Vector3));
  }
  const flies = ({ min, max }: Box3): boolean => min.y > low && (min.x + max.x) / 2 > back && (min.x + max.x) / 2 < front;
  const lists = { hull: [] as number[], roof: [] as number[] };
  const whole = { hull: new Box3(), roof: new Box3() };
  for (let i = 0; i < index.count; i++) {
    const corner = index.getX(i);
    const box = boxes.get(root(corner)) as Box3;
    const half = flies(box) ? 'roof' : 'hull';
    lists[half].push(corner);
    whole[half].union(box);
  }
  return { hull: part(geometry, lists.hull, whole.hull), roof: lists.roof.length ? part(geometry, lists.roof, whole.roof) : null };
}

export function findRoof(car: string, nodes: ReadonlyMap<string, Object3D>): void {
  const zone = ZONES[car];
  if (!zone) return;
  for (const name of ['body', 'body_far']) nodes.get(name)?.traverse((o) => void (o instanceof Mesh && known.set(o.geometry, split(o, zone))));
}
