import * as THREE from 'three';
import { touchMode } from '../../core/input';
import { airOf } from '../airs';
import { ground } from '../ground';
import { loadProps, put, setOf, type PropName, type SetName } from '../kit';
import { buildCanyons } from '../open/canyons';
import { buildHeaven } from '../open/heaven';
import { buildLakes } from '../open/lakes';
import { buildLand, buildVerges, measureLand } from '../open/land';
import { buildLater } from '../open/later';
import { buildRain } from '../open/rain';
import { buildRows, buildWoods, type Row } from '../open/rows';
import { buildWay, finishAt } from '../open/way';
import type { TrackPlan } from '../plan';
import { plan, pointAt } from '../track';
import { onTick } from '../world';
import type { JUNGLE_AIRS } from './airs';
import { buildElephants } from './elephant';
import { buildFalls } from './falls';
import { buildMonkeys } from './monkeys';
import { buildMushrooms, buildSigns } from './mushrooms';
import { buildGates, buildNuts, gates } from './nuts';
import { buildSerpent } from './serpent';
import { TRUNK } from './tricks';

type Things = Row['things'];
type Hour = keyof typeof JUNGLE_AIRS;
/** What grows right behind the bamboo, thicker or thinner, different on every track. */
const BUSHES: Record<Hour, Things> = {
  morning: [['hibiscusbush', 3.4], ['bananas', 2.5], ['giantfern', 3.4], ['hibiscusbush', 2.7], ['giantfern', 2.8]],
  mist: [['bamboos', 2.7], ['giantfern', 3.6], ['bamboos', 3.2], ['bananas', 2.6], ['giantfern', 2.9]],
  coral: [['palm', 2.3], ['bananas', 2.7], ['giantfern', 3.1], ['hibiscusbush', 3], ['bananas', 2.2]],
  storm: [['bananas', 3], ['giantfern', 3.6], ['hibiscusbush', 3], ['bananas', 2.4], ['bamboos', 2.8]],
  eclipse: [['hibiscusbush', 3.2], ['giantfern', 3.4], ['bamboos', 2.8], ['bananas', 2.6], ['idol', 1.7]],
};
const TREES: Record<Hour, Things> = {
  morning: [['jungletree', 3.6], ['palm', 3.4], ['jungletree', 3], ['bananas', 3.8]],
  mist: [['jungletree', 4.2], ['jungletree', 3.6], ['bamboos', 4.4], ['jungletree', 3.2]],
  coral: [['palm', 3.8], ['palm', 3.2], ['palm', 4.3], ['jungletree', 3.2]],
  storm: [['jungletree', 4], ['bananas', 4], ['jungletree', 3.4], ['palm', 3.4]],
  eclipse: [['jungletree', 3.6], ['palm', 3.6], ['bamboos', 4.2], ['jungletree', 3.2]],
};
const BIG: Record<Hour, Things> = {
  morning: [['treehouse', 3.6], ['idol', 4.4], ['treehouse', 3.2]], mist: [['idol', 5.2], ['treehouse', 3.4], ['idol', 4.2]], coral: [['treehouse', 3.8], ['treehouse', 3.2], ['idol', 4]],
  storm: [['idol', 4.6], ['treehouse', 3.6]], eclipse: [['idol', 5.6], ['idol', 4.4], ['treehouse', 3.4]],
};

/** Nothing stands where a giant lies or a giant coconut covers the road. */
function taken(metres: number, side: number): boolean {
  if (gates().some((at) => Math.abs(metres - at) < 26)) return true;
  if (plan.sneezes?.some((it) => it.side === side && metres > it.at - TRUNK.long - 78 && metres < it.at - TRUNK.long + 14)) return true;
  if (plan.tolls?.some((it) => Math.abs(metres - it.at) < (it.side === side ? 13 : 5))) return true;
  return !!plan.tails?.some((it) => it.side === side && Math.abs(metres - it.at) < 12);
}

/** What stands beside the road, from the bumper outwards. */
function rowsOf(air: Hour): Row[] {
  const dark = air === 'coral' || air === 'eclipse' || air === 'mist';
  return [
    { things: [['fencepost', 1.75]], every: 11, out: [-1.15, -1.05], look: 'along', loose: 0, room: 0, skip: (metres) => gates().some((at) => Math.abs(metres - at) < 22) },
    { things: BUSHES[air], every: 15, out: [2.6, 6], look: 'road', loose: 0.7, skip: taken },
    { things: [['giantfern', 2.6], ['hibiscusbush', 2.4], ['giantfern', 3]], every: 24, out: [6, 13], look: 'any', loose: 0.9, skip: taken },
    ...(dark ? [{ things: [['canelamp', 2.9]], every: 46, out: [0.9, 1.3], look: 'road', loose: 0.1, skip: taken } satisfies Row] : []),
    { things: TREES[air], every: 21, out: [12, 24], loose: 0.8, skip: taken },
    { things: BIG[air], every: 120, out: [24, 34], look: 'road', loose: 0.6, room: 60, skip: taken },
    { things: TREES[air], every: 26, out: [26, 46], loose: 0.9, skip: taken },
  ];
}
const LAND = '#c6d6b4'; // a little darker than its picture
const WOODS: readonly (readonly [PropName, number])[] = [['jungletree', 4.6], ['palm', 4], ['jungletree', 3.8], ['jungletree', 5.4], ['bananas', 4.4]];

/** The files this track needs. */
export function jungleSets({ air, hops, coconuts, tolls, sneezes, tails }: TrackPlan): SetName[] {
  const needs: PropName[] = ['flower_arch', 'sloth', ...WOODS.map(([name]) => name), ...rowsOf((air ?? 'morning') as Hour).flatMap(({ things }) => things.map(([name]) => name))];
  if (hops?.length || coconuts?.length) needs.push('nut');
  if (tolls?.length) needs.push('monkey');
  if (sneezes?.length || tails?.length) needs.push('snake_tail');
  return [...new Set(needs.map(setOf))];
}

/** A flower bed that has become a jungle: warm slabs with moss, bamboo and rope, leaves as large as cars. */
export async function buildJungle(): Promise<void> {
  const here = plan;
  const both = { side: THREE.DoubleSide } as const;
  const air = airOf(plan);
  const hour = (plan.air ?? 'morning') as Hour;
  const wet = hour === 'storm';
  const soil = ground('j_soil', { roughness: 0.95, relief: 1 });
  const bark = ground('j_bark', { roughness: 0.85, relief: 1, ...both });
  const planks = ground('w_planks', { roughness: 0.7, relief: 1, ...both });
  const swamp = ground('j_swamp', { roughness: 0.16, relief: 0, shine: 0.5 });
  const cliff = ground('j_cliff', { roughness: 0.9, relief: 1, ...both });
  const slabs = ground('j_road', { roughness: 0.5, relief: 1, shine: 0.3, ...both });
  measureLand();
  buildHeaven(air.heaven);
  buildLand(ground('j_leafy', { roughness: 0.95, relief: 0.8, color: LAND }), 24);
  buildLakes(swamp, 46);
  buildVerges(soil, 22, 0.7);
  buildCanyons(cliff, ground('j_swamp', { roughness: 0.14, relief: 0, shine: 0.8 }), 14);
  buildWay({
    road: ground('j_wide', { roughness: wet ? 0.3 : 0.52, relief: 1, shine: wet ? 0.8 : 0.35, ...both }), roadWide: 40.8,
    wall: bark, wallTile: 14, bumper: ground('j_bamboo', { roughness: 0.5, relief: 1, shine: 0.25, ...both }), bumperTile: 14, shell: bark, shellTile: 14, ramp: planks,
    lanes: {
      floor: { spiral: bark, bridge: planks, lake: ground('j_road', { roughness: 0.27, relief: 0.8, shine: 0.9, color: '#8fc4ac', ...both }), wash: ground('j_road', { roughness: 0.24, relief: 0.8, shine: 1, color: '#a8d0e4', ...both }), loop: slabs },
      arrows: '#ffe23a',
      pole: ground('j_bamboo', { roughness: 0.5, relief: 1, repeat: [1.4, 1] }),
    },
  });
  buildSigns('#ff4f86');
  if (air.rain) buildRain(air.rain);
  const later = air.later && buildLater(air);
  if (later) onTick((dt) => void later(dt));
  const rows = rowsOf(hour);
  const props = await loadProps(jungleSets(plan));
  if (plan !== here) return;
  buildMushrooms(props);
  buildMonkeys(props);
  buildNuts(props);
  buildGates(props);
  buildElephants(props);
  buildSerpent(props);
  buildFalls(props, cliff, ground('j_leafy', { roughness: 0.95, relief: 0.8, color: LAND, ...both }));
  buildRows(props, rows, 11);
  buildWoods(props, WOODS, touchMode ? 420 : 640, undefined, 40);
  if (!finishAt()) return;
  const { x, y, z, tx, tz } = pointAt(finishAt());
  put(props, 'flower_arch', [{ x, y: y - 0.2, z, size: 6, turn: (Math.atan2(-tz, tx) * 180) / Math.PI }]);
}
