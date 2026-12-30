import * as THREE from 'three';
import { ground } from '../maps/ground';
import { put, spot, type Place, type PropName, type Props } from '../maps/kit';
import { seeded } from '../maps/textures';
import { empty, within } from '../maps/world';
import { finishOf, rows, soils } from './brushes';
import { even, surfaceOf, type Line } from './contour';
import { LIFT, lotOf } from './layout';
import { layEdge, layGround, type Rib } from './pave';
import type { TownId } from './plans';
import { DRIVE, GARAGE, LARGEST, PARKING, rectOf, solid, type Placed } from './places';
import { DEEP, WATER, WIDE, blank, drawSoil, fieldOf, soilAt, type Link } from './soil';
import { BANK, WATER_LEVEL } from './streets';
import { theme } from './theme';
import { townNow } from './which';
import type { Box } from './zones';

// The ground of every plot: its lawn, what the player has drawn on it, stones along the edges and what grows at the water. It is only made again when the drawing has changed.
const FLAT = LIFT + 0.035; // drawn surfaces lie a little over the lawn
const EDGE: readonly Rib[] = [[-0.2, FLAT - 0.02, 0], [-0.15, FLAT + 0.07, 0.2], [-0.04, FLAT + 0.1, 0.4], [0.12, FLAT + 0.1, 0.7], [0.18, LIFT - 0.02, 1]];

const lawns = new Map<string, { group: THREE.Group; key: string }>();
export const lawnsGroup = new THREE.Group();

/** The drawing with the stones of the way that every car needs. */
function withDrive(cells: Uint8Array): Uint8Array {
  const line = [{ x: DRIVE.left + 2.2, z: PARKING.z }, { x: LARGEST.right + 3, z: PARKING.z }];
  const way = drawSoil(blank(), line, 2.1, 1, () => true) ?? blank();
  return cells.map((soil, i) => soil || (way[i] as number));
}

function build(car: string, drawn: Uint8Array): void {
  const { x, z } = lotOf(car);
  const cells = withDrive(drawn);
  const lawn = surfaceOf(fieldOf(cells, WATER, true));
  const look = theme();
  layGround(look.plot(), cells.includes(WATER) ? lawn : { triangles: plain(), lines: [] }, LIFT, look.landTile, x, z);
  for (const one of soils()) {
    const { soil, picture, tile, edge, bare } = one;
    if (!cells.includes(soil)) continue;
    const surface = surfaceOf(fieldOf(cells, soil));
    const lines: Line[] = surface.lines.map((line) => even(line, 0.5));
    if (soil === WATER) {
      layGround(look.water(), surface, WATER_LEVEL, 9, x, z);
      layEdge(look.bank(), lines, BANK, 4, x, z);
      continue;
    }
    layGround(ground(picture, finishOf(one)), surface, FLAT + soil * 0.002, tile, x, z);
    if (!edge || bare) continue;
    // Stones only where a surface ends at the lawn, not where the next one begins.
    layEdge(ground(edge, { roughness: 0.75, relief: 0.9 }), lines, EDGE, edge === 'g_kerb' ? 4.6 : 3, x, z, (p, out) => {
      const next = soilAt(cells, p.x + out.x * 0.7, p.z + out.z * 0.7);
      return next === 0 || (next > soil && next !== WATER) || soils().some((other) => other.soil === next && other.bare);
    });
  }
}
const plain = (): number[] => {
  const { left, right, back, front } = LARGEST;
  return [left, back, left, front, right, back, right, back, left, front, right, front];
};

/** Makes the grounds that have changed. */
export function layLawns(list: readonly { car: string; cells: Uint8Array; key: string }[]): void {
  for (const { car, cells, key: drawing } of list) {
    const key = `${townNow()} ${drawing}`;
    const old = lawns.get(car);
    if (old?.key === key) continue;
    const group = old?.group ?? new THREE.Group();
    if (!old) lawnsGroup.add(group);
    empty(group);
    within(group, () => build(car, cells));
    lawns.set(car, { group, key });
  }
}

// ---------- rows ----------
const hides = ({ x, z }: Link, [left, right, back, front]: Box, much: number): boolean => x > left - much && x < right + much && z > back - much && z < front + much;
const NO_ROWS: readonly Box[] = [[GARAGE.x - 3.7, DRIVE.left, GARAGE.z - 3.3, GARAGE.z + 3.3], [DRIVE.left, LARGEST.right, DRIVE.back, DRIVE.front]];
/** Hedges, tyres and posts make room for whatever stands in their way, and for the car. */
export function rowsOf(car: string, links: readonly Link[], things: readonly Placed[]): Map<PropName, Place[]> {
  const { x, z } = lotOf(car);
  const boxes = things.filter(solid).map(rectOf);
  const list = new Map<PropName, Place[]>();
  links.forEach((link, i) => {
    const row = rows().find(({ kind }) => kind === link.kind);
    if (!row || NO_ROWS.some((box) => hides(link, box, 0.1)) || boxes.some((box) => hides(link, box, 0.15))) return;
    const name = row.models[i % row.models.length] as PropName;
    list.set(name, [...(list.get(name) ?? []), spot(x + link.x, LIFT, z + link.z, 1, link.turn)]);
  });
  return list;
}

// ---------- at the water ----------
const SHORE: Record<TownId, { stone: PropName; reed: PropName; lily?: PropName }> = { yard: { stone: 'k_stone', reed: 'k_reed', lily: 'k_lily' }, winter: { stone: 'n_stone', reed: 'n_reed' }, jungle: { stone: 'j_stone', reed: 'j_reed', lily: 'j_lily' } };
const shores = new Map<string, { key: string; list: Map<PropName, Place[]> }>();
/** Stones, reeds and lilies, always the same for the same drawing. */
export function shoreOf(car: string, cells: Uint8Array, drawing: string): ReadonlyMap<PropName, readonly Place[]> {
  const key = `${townNow()} ${drawing}`;
  const known = shores.get(car);
  if (known?.key === key) return known.list;
  const list = new Map<PropName, Place[]>();
  if (cells.includes(WATER)) {
    const { x, z } = lotOf(car);
    const random = seeded(77 + car.length);
    const { stone, reed, lily } = SHORE[townNow()];
    const note = (name: PropName, px: number, pz: number, y: number, size: number): void => void list.set(name, [...(list.get(name) ?? []), spot(x + px, y, z + pz, size, random() * 360)]);
    for (const line of surfaceOf(fieldOf(cells, WATER)).lines) for (const { x: px, z: pz } of even(line, 1.15).points) {
      const kind = random();
      const [a, b] = [(random() - 0.5) * 0.5, (random() - 0.5) * 0.5];
      if (kind < 0.42) note(stone, px + a, pz + b, LIFT - 0.12, 0.7 + random() * 0.6);
      else if (kind < 0.54) note(reed, px + a, pz + b, LIFT - 0.1, 0.8 + random() * 0.4);
    }
    if (lily) for (let k = 5; k < DEEP; k += 5) for (let i = 5; i < WIDE; i += 5) {
      const [px, pz] = [LARGEST.left + (i + random() * 3) / 2, LARGEST.back + (k + random() * 3) / 2];
      if (random() < 0.4 && [-1, 0, 1].every((d) => soilAt(cells, px + d, pz) === WATER && soilAt(cells, px, pz + d) === WATER)) note(lily, px, pz, WATER_LEVEL + 0.01, 0.8 + random() * 0.5);
    }
  }
  shores.set(car, { key, list });
  return list;
}
/** Puts them there as soon as their models have arrived. */
export function putAll(props: Props, list: ReadonlyMap<PropName, readonly Place[]>, light: boolean | 'low' = false, shadows = true): void {
  for (const [name, places] of list) if (props.has(name)) put(props, name, places, light).forEach((mesh) => (mesh.castShadow &&= shadows));
}
