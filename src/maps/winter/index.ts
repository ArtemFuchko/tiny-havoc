import * as THREE from 'three';
import { ground } from '../ground';
import { loadProps, put, type PropName } from '../kit';
import { buildHeaven } from '../open/heaven';
import { buildCanyons } from '../open/canyons';
import { buildLakes } from '../open/lakes';
import { buildLand, buildVerges, measureLand } from '../open/land';
import { buildRows, buildWoods, type Row } from '../open/rows';
import { buildBulbs, buildWay, finishAt } from '../open/way';
import { buildSnowfall } from '../street/weather';
import { plan, pointAt } from '../track';

const GIFTS: Row['things'] = [['gift_red', 2.2], ['gift_blue', 1.9], ['gift_green', 2.1], ['gift_violet', 1.8], ['gift_red', 1.4]];
const HOUSES: Row['things'] = [['cabin', 3.7], ['chalet', 3.6], ['cabin', 3.3], ['chalet', 3.9]];

/** What stands beside the road, from the bumper outwards. */
const ROWS: readonly Row[] = [
  { things: [['xlamp', 2.3]], every: 46, out: [1.6, 2.2], look: 'road', loose: 0.1 },
  { things: GIFTS, every: 21, out: [2.4, 8] },
  { things: [['cane', 2.2], ['snowman', 1.7], ['cane', 1.8], ['xfence', 2.4]], every: 38, out: [3, 6], look: 'road' },
  { things: HOUSES, every: 47, out: [15, 23], look: 'road', loose: 0.35, room: 60 },
  { things: [['xtree', 3.1], ['fir', 3.4], ['fir', 2.7], ['xtree', 2.5]], every: 34, out: [8, 14], loose: 0.8 },
  { things: [...HOUSES, ['beacon', 4.2]], every: 72, out: [44, 62], look: 'road', loose: 0.6, room: 90 },
];

const TREES: readonly (readonly [PropName, number])[] = [['fir', 4.2], ['fir', 5.2], ['fir', 3.4]];

/** Winter town at night under the open sky: ice, presents, lit windows. */
export async function buildWinter(): Promise<void> {
  const here = plan;
  const snow = ground('w_snow', { roughness: 0.95, relief: 0.8 });
  const cliff = ground('w_cliff', { roughness: 0.22, relief: 1, shine: 0.7, side: THREE.DoubleSide });
  measureLand();
  buildHeaven({
    colors: [[0, '#0a1450'], [0.45, '#17308f'], [0.75, '#2f5cc8'], [0.93, '#7ea6ee'], [1, '#a9c6f6']],
    stars: 420,
    moon: { turn: 0.62, height: 0.3, color: '#f3f7ff' },
    ranges: [{ peak: '#b9cffa', foot: '#6f95e0', high: 190, far: 760, rough: 1 }, { peak: '#8fb0f0', foot: '#5f88dc', high: 96, far: 700, rough: 1.7 }],
  });
  const wide = (plan.half ?? 0) > 15;
  buildLand(snow, 24);
  buildLakes(ground('w_lake', { roughness: 0.07, relief: 0.5, shine: 1.3 }), 40);
  buildVerges(snow, 24);
  buildCanyons(cliff, new THREE.MeshStandardMaterial({ color: '#1e57c4', roughness: 0.12, metalness: 0.1 }), 14);
  buildWay({
    road: ground(wide ? 'w_wide' : 'w_ice', { roughness: 0.2, relief: 0.9, shine: 0.85, side: THREE.DoubleSide }),
    roadWide: wide ? 40.8 : 28,
    wall: cliff, wallTile: 14,
    bumper: ground('w_candy', { roughness: 0.3, relief: 0, shine: 0.5, side: THREE.DoubleSide }), bumperTile: 8,
    lanes: {
      floor: {
        loop: ground('w_ice', { roughness: 0.2, relief: 0.9, shine: 0.85, side: THREE.DoubleSide, color: '#ffd9a0' }),
        spiral: ground('w_ice', { roughness: 0.2, relief: 0.9, shine: 0.85, side: THREE.DoubleSide, color: '#ffc0dc' }),
        bridge: ground('w_ice', { roughness: 0.2, relief: 0.9, shine: 0.85, side: THREE.DoubleSide, color: '#bff0b4' }),
        lake: ground('w_ice', { roughness: 0.08, relief: 0.4, shine: 1.2, side: THREE.DoubleSide, color: '#7fd0e8' }),
      },
      arrows: '#ffb81c',
      pole: ground('w_candy', { roughness: 0.3, relief: 0, shine: 0.5 }),
    },
    shell: ground('w_wrap', { roughness: 0.4, side: THREE.DoubleSide, glow: 0.45 }), shellTile: 28,
    ramp: ground('w_wrap', { roughness: 0.35, relief: 1, shine: 0.4, side: THREE.DoubleSide }),
  });
  buildBulbs(['#ff4a3a', '#ffd23a', '#3fe06a', '#3f9dff', '#ff6fd0']);
  buildSnowfall();
  const props = await loadProps(['xmas', 'cabins', 'winter']);
  if (plan !== here) return;
  buildRows(props, ROWS);
  buildWoods(props, TREES, 420);
  if (finishAt()) {
    const { x, y, z, tx, tz } = pointAt(finishAt());
    put(props, 'xarch', [{ x, y: y - 0.2, z, size: wide ? 5.9 : 4.15, turn: (Math.atan2(-tz, tx) * 180) / Math.PI + 180 }]);
  }
}
