import * as THREE from 'three';
import { crossed, onMainRoad } from '../borders';
import { laneEdge } from '../forks';
import { loadProps, placing, put, spot, type Place, type PropName, type Props } from '../kit';
import { halo } from '../pieces';
import { addRoof } from '../roofs';
import { beside } from '../sweep';
import { RAIL, TRACK_LENGTH, plan, pointAt, routeInfo } from '../track';
import { onTick } from '../world';
import { supports } from './deck';
import { DRAWER, TOP } from './room';

const THICK = 0.62; // of a book, in its own size
const RULER = 10.6; // wide enough for a car
const CASE = 12;
const CLIFF = 14; // size of the books that carry the road

/** Things around the track. */
const PLACES: Partial<Record<PropName, readonly Place[]>> = {
  globe: [spot(162, 0, -54, 15.6, -115)],
  desklamp: [spot(262, 0, 92, 12.5, 150)],
  cup: [spot(96, 0, 190, 10.5, 40), spot(268, 0, -128, 12, 200), spot(-128, 0, 56, 10, 70)],
  clock: [spot(196, 0, 46, 11, 172), spot(-292, 0, -60, 13, 0)],
  apple: [spot(74, 0, -66, 9, 205), spot(-62, 0, -92, 10, 140)],
  notebook: [spot(-110, 0, 168, 13, 4), spot(-160, 0, -96, 17, 10)],
  textbook: [spot(-262, 0, 168, 13, 12), spot(-70, 0, -176, 14, -8)],
  calculator: [spot(-52, 0, 166, 11, 24), spot(-240, 0, -130, 13, -30)],
  paperball: [spot(66, 0, -40, 5, 80), spot(108, 0, -84, 7, 0), spot(92, 0, 34, 5.4, 200), spot(-30, 0, 58, 6, 20), spot(-206, 0, -46, 7, 60), spot(4, 0, -108, 6, 10), spot(232, 0, -20, 6, 0)],
  eraser: [spot(72, 0, 38, 6.4, -28), spot(-96, 0, 62, 7, 40), spot(250, 0, -60, 8, 80)],
  sharpener: [spot(-60, 0, 66, 7, 20), spot(150, 0, 150, 9, 120)],
  glue: [spot(92, 0, -122, 10, 30), spot(254, 0, 26, 10, 0), spot(-22, 0, -68, 9, 0)],
  tape: [spot(120, 0, 72, 7, 0), spot(-168, 0, 70, 7, 0), spot(20, 0, -206, 9, 0)],
  scissors: [spot(40, 0, -118, 10, 24), spot(206, 0, 168, 10, 150)],
  pencil: [spot(-30, 0, 94, 5, 8), spot(210, 0, -150, 6, 30)],
  pencil_red: [spot(-300, 0, 60, 6, 96)],
  book_blue: [spot(286, 0.0, 150, 15, 83), spot(282, 9.3, -196, 15, 88), spot(-286, 18.6, -200, 15, 8)],
  book_red: [spot(286, 9.3, 150, 15, 90), spot(282, 18.6, -196, 15, 96), spot(-286, 0.0, -200, 15, -10)],
  book_green: [spot(286, 18.6, 150, 15, 86), spot(-286, 27.9, -200, 15, 17), spot(150, 0.0, -196, 14, 4)],
  book_violet: [spot(286, 27.9, 150, 15, 93), spot(-286, 9.3, -200, 15, -1)],
  book_orange: [spot(286, 37.2, 150, 15, 89), spot(282, 0.0, -196, 15, 80), spot(150, 9.3, -196, 14, 12)],
};
/** Many copies, or far from the road: fewer triangles are enough. */
const LIGHT: ReadonlySet<PropName> = new Set(['paperball', 'scissors', 'eraser', 'sharpener', 'tape', 'calculator']);

const all = new Map<PropName, Place[]>();
const more = (name: PropName, place: Place): void => void all.set(name, [...(all.get(name) ?? []), place]);

/** Cliffs of books, and the stacks that hold the cardboard. */
function stackBooks(): void {
  const T = THICK * CLIFF;
  [-23.4, -85.4, -147.4].forEach((x, i) => {
    more(i === 1 ? 'book_blue' : 'book_green', spot(x, TOP, [-1.4, 1, -0.8][i] as number, CLIFF, [1.2, -1, 180][i]));
    more(i === 1 ? 'book_green' : 'book_red', spot(x - 0.4, TOP + T, 0, CLIFF, i === 1 ? 180 : 0));
  });
  more('book_blue', spot(65.4, TOP, 0, CLIFF));
  const colors = ['book_green', 'book_red', 'book_blue'] as const;
  supports().forEach(({ x, z, tall, turn }, n) => {
    const count = Math.max(1, Math.round((tall - TOP) / (THICK * 7)));
    const size = (tall - TOP) / count / THICK;
    for (let k = 0; k < count; k++) more(colors[(k + n) % 3] as PropName, spot(x, TOP + k * THICK * size, z, size, turn + Math.sin(k * 9 + n * 4) * 7 + (k % 2) * 180));
  });
}

const PENCIL = 2.7; // size of the pencils beside the main road; sharp bends of the shortcut need short ones

/** Pencils lie end to end along a road instead of a guardrail. */
function layPencils(route: number, line: number, first: number, last: number, size: number, skip: (metres: number) => boolean): void {
  let k = line > 0 ? 0 : 1;
  let from = beside(pointAt(first, route), line);
  for (let metres = first + 1; metres < last; metres++) {
    const p = pointAt(metres, route);
    const to = beside(p, line);
    if (!p.solid || skip(metres)) from = to; // an opening: begin again behind it
    const long = from.distanceTo(to);
    if (long < 6.4 * size) continue;
    const back = k % 4 > 1;
    const middle = from.clone().add(to).multiplyScalar(0.5);
    const lean = (Math.asin((to.y - from.y) / long) * 180) / Math.PI;
    more(k % 2 ? 'pencil' : 'pencil_red', spot(middle.x, middle.y, middle.z, size, (Math.atan2(-(to.z - from.z), to.x - from.x) * 180) / Math.PI + (back ? 180 : 0), back ? -lean : lean));
    k++;
    from = to;
  }
}

/** Both sides of the main road, and the way through the pencil case up to the case itself. */
function layBorders(): void {
  for (const s of [-1, 1]) {
    const line = s * (RAIL + 1);
    layPencils(0, line, 0, TRACK_LENGTH, PENCIL, (metres) => crossed(metres, line, 1));
    plan.shortcuts.forEach(({ kind, half }, i) => {
      if (kind !== 'case') return;
      const { from, to } = routeInfo(i + 1);
      const aside = s * (laneEdge(half) + 1);
      layPencils(i + 1, aside, from, to, PENCIL * 0.66, (metres) => Math.abs(metres - (from + to) / 2) < CASE * 3.1 || onMainRoad(metres, i + 1, aside, 1));
    });
  }
}

/** The drawer is full, and something tall sticks out on both sides of the jump. */
function fillDrawer(): void {
  const things: readonly (readonly [PropName, number])[] = [['pencil', 5], ['eraser', 4.8], ['paperball', 4.6], ['pencil_red', 5], ['tape', 4.4], ['scissors', 4.6], ['pencil', 5], ['calculator', 5.2], ['pencil_red', 5]];
  const { left, right, back, front, floor } = DRAWER;
  for (let i = 0; i < 70; i++) {
    const [name, size] = things[i % things.length] as readonly [PropName, number];
    more(name, spot(left + 8 + ((i * 17.7) % (right - left - 16)), floor + 1 + (i % 5) * 2.5, back + 8 + ((i * 47.3) % (front - back - 16)), size, (i * 137) % 360, Math.sin(i * 3) * 10, Math.cos(i * 5) * 12));
  }
  for (const [name, x, y, z, size, turn, lean] of [
    ['pencil', 20, 4, -23, 5.6, 90, -82], ['pencil_red', 28, 1, -31, 5.4, 90, -76], ['pencil', 24, 3, 24, 5.6, -90, -84], ['pencil_red', 15, 0, 32, 5.4, -90, -97], ['pencil', 30, 1, 46, 5.4, -90, -80], ['pencil_red', 14, 0, -48, 5.4, 90, -86],
  ] as const) more(name, spot(x, y, z, size, turn, lean));
}

/** The pencil case and the ruler lie along their shortcuts. */
function placeShortcuts(): void {
  plan.shortcuts.forEach(({ kind }, i) => {
    const { from, to, own } = routeInfo(i + 1);
    const along = (name: PropName, a: THREE.Vector3, b: THREE.Vector3, size: number, long = 1, sink = 0.1): void => {
      const middle = a.clone().add(b).multiplyScalar(0.5);
      const turn = (Math.atan2(-(b.z - a.z), b.x - a.x) * 180) / Math.PI;
      const lean = (Math.atan2(b.y - a.y, Math.hypot(b.x - a.x, b.z - a.z)) * 180) / Math.PI;
      more(name, { ...spot(middle.x, middle.y - sink * size, middle.z, size, turn, lean), long });
    };
    const at = (metres: number): THREE.Vector3 => beside(pointAt(metres, i + 1), 0);
    if (kind === 'case') along('pencilcase', at((from + to) / 2 - 20), at((from + to) / 2 + 20), CASE, 0.9, 0.125);
    if (kind === 'case') addRoof({ route: i + 1, from: (from + to) / 2 - 34, to: (from + to) / 2 + 34, half: CASE * 0.9, spring: 0, top: CASE * 1.2 });
    if (kind !== 'ruler') return;
    const [a, b] = [at(own.from + (own.to - own.from) * 0.04), at(own.to - (own.to - own.from) * 0.04)];
    along('ruler', a, b, RULER, a.distanceTo(b) / 9.6 / RULER);
  });
}

/** Two paper planes circle over the desk. */
function flyPlanes(props: Props): void {
  const [mesh] = put(props, 'plane', [spot(0, 60, 0, 7), spot(0, 80, 0, 6)]);
  if (!mesh) return;
  mesh.frustumCulled = false;
  const own = new THREE.Matrix4();
  mesh.getMatrixAt(0, own); // how the model itself sits, without the place it was given
  const sit = placing(spot(0, 60, 0, 7)).invert().multiply(own);
  onTick((_, time) => {
    [[150, 90, 62, 0.16, 7], [120, 130, 86, -0.12, 6]].forEach(([rx, rz, y, speed, size], i) => {
      const a = time * (speed as number) + i * 2;
      const way = Math.sign(speed as number);
      const turn = (Math.atan2(-Math.cos(a) * (rz as number) * way, -Math.sin(a) * (rx as number) * way) * 180) / Math.PI;
      const place = spot(Math.cos(a) * (rx as number) + 30, (y as number) + Math.sin(time * 0.9 + i) * 6, Math.sin(a) * (rz as number), size as number, turn, Math.cos(time * 0.9 + i) * 8, way * -16);
      mesh.setMatrixAt(i, placing(place).multiply(sit));
    });
    mesh.instanceMatrix.needsUpdate = true;
  });
}

/** Loads the models and puts them on the desk, unless the player has already left for another map. */
export async function buildProps(): Promise<void> {
  const here = plan;
  const props = await loadProps(['books', 'desk', 'school', 'case']);
  if (plan !== here) return;
  all.clear();
  for (const [name, places] of Object.entries(PLACES) as [PropName, readonly Place[]][]) places.forEach((place) => more(name, { ...place, y: place.y + TOP }));
  more('ink', spot(44, TOP, 172, 10, 76));
  stackBooks();
  layBorders();
  fillDrawer();
  placeShortcuts();
  all.forEach((places, name) => put(props, name, places, LIGHT.has(name) || places.length > 12));
  flyPlanes(props);
  halo(243, 58, 84, 90, '#ffd070', 0.5);
}
