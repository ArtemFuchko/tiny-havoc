import * as THREE from 'three';
import { ground } from '../ground';
import { loadProps, put, type PropName } from '../kit';
import { buildHeaven } from '../open/heaven';
import { buildCanyons } from '../open/canyons';
import { buildLand, buildVerges, measureLand } from '../open/land';
import { buildRows, buildWoods, type Row } from '../open/rows';
import { buildTyres } from '../open/tyres';
import { buildWay, finishAt } from '../open/way';
import { plan, pointAt } from '../track';

/** What stands beside the road, from the bumper outwards. */
const ROWS: readonly Row[] = [
  { things: [['yardblock', 1.5], ['tyreheap', 1.5], ['yardblock', 1.35]], every: 44, out: [1.8, 3.2], look: 'road', loose: 0.3 },
  { things: [['tyreheap', 1.9], ['toolboxes', 2.1], ['woodcrates', 1.9], ['tyreheap', 1.6], ['woodcrates', 1.5]], every: 25, out: [3.4, 9], look: 'road' },
  { things: [['plankfence', 2.3]], every: 13, out: [10.5, 11.5], look: 'road', loose: 0.12 },
  { things: [['workshop', 3.1], ['oldtruck', 2.7], ['workshop', 2.8], ['bigpipe', 2.7]], every: 58, out: [20, 27], look: 'road', loose: 0.4, room: 60 },
  { things: [['tree', 2.6], ['tree', 3.1], ['sapling', 3]], every: 32, out: [13, 17], loose: 0.8 },
  { things: [['lookout', 2.5], ['workshop', 3.3], ['oldtruck', 2.9]], every: 90, out: [40, 60], look: 'road', loose: 0.6, room: 90 },
];
const TREES: readonly (readonly [PropName, number])[] = [['tree', 3.4], ['tree', 4.2], ['tree', 2.8]];

/** The yard of a car repair shop on a summer day: patched asphalt, walls of tin, heaps of tyres. */
export async function buildYard(): Promise<void> {
  const here = plan;
  const earth = ground('y_earth', { roughness: 0.95, relief: 0.9 });
  const tin = ground('y_tin', { roughness: 0.5, metalness: 0.25, relief: 1, shine: 0.5, side: THREE.DoubleSide });
  const road = ground('y_road', { roughness: 0.75, relief: 1, shine: 0.25, side: THREE.DoubleSide });
  measureLand();
  buildHeaven({
    colors: [[0, '#1f78d8'], [0.5, '#4fa4ee'], [0.8, '#8fcaf6'], [0.95, '#cfeaf8'], [1, '#d8eef4']],
    clouds: 26,
    ranges: [{ peak: '#9fc7a8', foot: '#c4e0e6', high: 150, far: 760, rough: 0.8 }, { peak: '#7fb35c', foot: '#a9cf92', high: 70, far: 700, rough: 1.5 }],
  });
  buildLand(ground('y_grass', { roughness: 0.95, relief: 0.8 }), 26);
  buildVerges(earth, 22);
  buildCanyons(earth, new THREE.MeshStandardMaterial({ color: '#17131f', roughness: 0.08, metalness: 0.3 }), 14);
  buildWay({ road, wall: tin, wallTile: 14, bumper: ground('g_kerb', { roughness: 0.55, relief: 1, shine: 0.3, side: THREE.DoubleSide }), bumperTile: 14, shell: tin, shellTile: 14, ramp: ground('w_planks', { roughness: 0.7, relief: 1, side: THREE.DoubleSide }) });
  const props = await loadProps(['yardbig', 'yardjunk', 'towngreen']);
  if (plan !== here) return;
  buildTyres(props);
  buildRows(props, ROWS, 9);
  buildWoods(props, TREES, 360);
  const { x, y, z, tx, tz } = pointAt(finishAt());
  put(props, 'yarch', [{ x, y: y - 0.2, z, size: 3.9, turn: (Math.atan2(-tz, tx) * 180) / Math.PI }]);
}
