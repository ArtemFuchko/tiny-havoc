import * as THREE from 'three';
import { ground } from '../ground';
import { loadProps, put, setOf, type PropName, type SetName } from '../kit';
import { airOf } from '../airs';
import { buildHeaven } from '../open/heaven';
import { buildCanyons } from '../open/canyons';
import { buildLakes } from '../open/lakes';
import { buildLand, buildVerges, measureLand } from '../open/land';
import { buildPipes } from '../open/pipes';
import { buildRows, buildWoods, type Row } from '../open/rows';
import { buildTyres } from '../open/tyres';
import { buildWay, finishAt } from '../open/way';
import type { TrackPlan } from '../plan';
import { plan, pointAt } from '../track';
import type { YARD_AIRS } from './airs';
import { buildLoad } from './load';
import { buildPresses } from './presses';
import { buildLeaps, buildPumps } from './pumps';
import { buildRain } from '../open/rain';
import { buildWash } from './wash';

type Things = Row['things'];
type Hour = keyof typeof YARD_AIRS;
/** What lies behind the bumper, different on every track: tyres, cars that were pressed into cubes, pipes, barrels and tanks. */
const HEAPS: Record<Hour, Things> = {
  day: [['tyreheap', 2.5], ['toolboxes', 2.6], ['woodcrates', 2.4], ['tyreheap', 2.1], ['woodcrates', 1.9]],
  dusty: [['scrapcubes', 3.1], ['tyreheap', 2.2], ['scrapcube', 3.2], ['scrapcubes', 2.6], ['scrapcube', 2.6]],
  shower: [['toolboxes', 2.6], ['bigpipe', 1.5], ['tyreheap', 2.3], ['woodcrates', 2.4], ['bigpipe', 1.2]],
  sunset: [['tyreheap', 2.2], ['oil_tank', 1.3], ['woodcrates', 2.3], ['toolboxes', 2.4], ['oil_tank', 1.6]],
  evening: [['tyreheap', 2.4], ['scrapcubes', 2.8], ['toolboxes', 2.6], ['woodcrates', 2.4], ['scrapcube', 2.8]],
};
const BIG: Partial<Record<Hour, Things>> = {
  dusty: [['workshop', 3.4], ['scrapcubes', 6.5], ['oldtruck', 3], ['scrapcubes', 5.4]],
  shower: [['workshop', 3.4], ['bigpipe', 3.4], ['bigpipe', 2.8], ['oldtruck', 3]],
  sunset: [['oil_tank', 3.6], ['workshop', 3.4], ['oil_tank', 3], ['bigpipe', 2.8]],
};
/** Beside the giant truck nothing tall stands. */
const nearTruck = (metres: number, side: number): boolean => !!plan.slide && side === plan.slide.side && metres > plan.slide.at - 130 && metres < plan.slide.at + 50;
/** ... and beside the press only its frame. */
const nearPress = (metres: number): boolean => !!plan.presses?.some(({ at }) => Math.abs(metres - at) < 16);

/** What stands beside the road, from the bumper outwards. */
function rowsOf(air: Hour): Row[] {
  const skip = (metres: number, side: number): boolean => nearTruck(metres, side) || nearPress(metres);
  return [
    { things: [['yardblock', 1.9], ['tyreheap', 1.9], ['yardblock', 1.7]], every: 44, out: [1.8, 3.4], look: 'road', loose: 0.3, skip },
    { things: HEAPS[air], every: 27, out: [4, 10], look: 'road', skip },
    ...(air === 'sunset' || air === 'evening' ? [{ things: [['streetlamp', 2.6]], every: 52, out: [1.8, 2.2], look: 'road', loose: 0.1, skip } satisfies Row] : []),
    { things: [['plankfence', 2.6]], every: 14.5, out: [12, 13], look: 'road', loose: 0.12, skip },
    { things: BIG[air] ?? [['workshop', 3.4], ['oldtruck', 3], ['workshop', 3.1], ['bigpipe', 3]], every: 58, out: [22, 30], look: 'road', loose: 0.4, room: 60, skip },
    { things: [['tree', 2.8], ['tree', 3.3], ['sapling', 3.2]], every: 34, out: [15, 19], loose: 0.8, skip },
    { things: [['lookout', 2.9], ['workshop', 3.6], ['oldtruck', 3.2]], every: 90, out: [42, 62], look: 'road', loose: 0.6, room: 90, skip },
  ];
}
const TREES: readonly (readonly [PropName, number])[] = [['tree', 3.4], ['tree', 4.2], ['tree', 2.8]];

/** The files this track needs. */
export function yardSets({ air, shortcuts, presses, slide }: TrackPlan): SetName[] {
  const needs: PropName[] = ['yarch', 'rimtyre', 'raccoon', ...rowsOf((air ?? 'day') as Hour).flatMap(({ things }) => things.map(([name]) => name))];
  if (shortcuts.some(({ kind }) => kind === 'wash')) needs.push('wash_hall');
  if (shortcuts.some(({ gap }) => gap) || air === 'sunset') needs.push('leap_end');
  if (presses?.length) needs.push('press_frame');
  if (slide) needs.push('dump_truck');
  return [...new Set(needs.map(setOf))];
}

/** The yard of a car repair shop: patched asphalt, walls of tin, heaps of tyres, lakes of oil. */
export async function buildYard(): Promise<void> {
  const here = plan;
  const both = { side: THREE.DoubleSide } as const;
  const earth = ground('y_earth', { roughness: 0.95, relief: 0.9 });
  const tin = ground('y_tin', { roughness: 0.5, metalness: 0.25, relief: 1, shine: 0.5, ...both });
  const road = ground('y_road', { roughness: 0.75, relief: 1, shine: 0.25, ...both });
  const planks = ground('w_planks', { roughness: 0.7, relief: 1, ...both });
  const rust = ground('y_rust', { roughness: 0.55, metalness: 0.2, relief: 1, shine: 0.35, ...both });
  const oil = ground('y_oil', { roughness: 0.16, relief: 0, shine: 0.45 });
  const air = airOf(plan);
  measureLand();
  buildHeaven(air.heaven);
  buildLand(ground('y_grass', { roughness: 0.95, relief: 0.8 }), 26);
  buildLakes(oil, 60);
  buildVerges(earth, 22);
  buildCanyons(ground('y_earth', { roughness: 0.9, relief: 1, ...both }), ground('y_oil', { roughness: 0.14, relief: 0, shine: 0.9 }), 14);
  buildWay({
    road: ground('y_wide', { roughness: 0.75, relief: 1, shine: 0.25, ...both }), roadWide: 40.8,
    wall: tin, wallTile: 14, bumper: ground('g_kerb', { roughness: 0.55, relief: 1, shine: 0.3, ...both }), bumperTile: 14, shell: tin, shellTile: 14, ramp: planks,
    lanes: {
      floor: {
        loop: road, spiral: tin, bridge: planks, pipe: rust,
        lake: ground('y_road', { roughness: 0.27, relief: 0.5, shine: 0.9, color: '#8d82ae', ...both }),
        wash: ground('y_tiles', { roughness: 0.24, relief: 0.6, shine: 1, repeat: [2, 2], ...both }),
      },
      arrows: '#ffb81c',
      pole: ground('y_hazard', { roughness: 0.6, relief: 0.6 }),
    },
  });
  if (air.rain) buildRain(air.rain);
  const rows = rowsOf((plan.air ?? 'day') as Hour);
  const pumps = plan.air === 'sunset';
  const props = await loadProps(yardSets(plan));
  if (plan !== here) return;
  buildTyres(props);
  buildPipes({ shell: rust, collar: ground('y_plate', { roughness: 0.45, metalness: 0.3, shine: 0.5 }), mouth: ground('y_hazard', { roughness: 0.5, relief: 0.6, repeat: [8, 1] }) }, props);
  buildPresses(props);
  buildWash(props);
  buildLeaps(props);
  if (pumps) buildPumps(props);
  buildLoad(props, earth, air);
  buildRows(props, rows, 9);
  buildWoods(props, TREES, 360);
  if (!finishAt()) return;
  const { x, y, z, tx, tz } = pointAt(finishAt());
  put(props, 'yarch', [{ x, y: y - 0.2, z, size: 5.6, turn: (Math.atan2(-tz, tx) * 180) / Math.PI }]);
}
