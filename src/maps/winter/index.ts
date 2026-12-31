import * as THREE from 'three';
import { damp } from '../../core/math';
import { shade } from '../../core/renderer';
import { ground } from '../ground';
import { loadProps, put, type PropName, type SetName } from '../kit';
import { buildAurora } from '../open/aurora';
import { buildHeaven } from '../open/heaven';
import { buildCanyons } from '../open/canyons';
import { buildLakes } from '../open/lakes';
import { buildLand, buildVerges, measureLand } from '../open/land';
import { buildRows, buildWoods, type Row } from '../open/rows';
import { buildTunnels, underRoof } from '../open/tunnels';
import { buildBulbs, buildWay, finishAt } from '../open/way';
import { buildSnowfall } from './weather';
import type { TrackPlan } from '../plan';
import { plan, pointAt } from '../track';
import { onTick } from '../world';
import { airOf } from '../airs';
import { buildAvalanche } from './avalanche';
import { beforeHost, buildBowling, nearHost } from './bowling';
import { buildPresent } from './present';

const GIFTS: Row['things'] = [['gift_red', 2.2], ['gift_blue', 1.9], ['gift_green', 2.1], ['gift_violet', 1.8], ['gift_red', 1.4]];
const HOUSES: Row['things'] = [['cabin', 3.7], ['chalet', 3.6], ['cabin', 3.3], ['chalet', 3.9]];

/** Nothing tall stands between the road and the hill of an avalanche or the giant snowman. */
const inView = (metres: number, side: number): boolean => !!plan.slide && side === plan.slide.side && metres > plan.slide.at - 270 && metres < plan.slide.at + 60 || (side < 0 && beforeHost(metres));
/** What stands beside the road, from the bumper outwards. */
const ROWS: readonly Row[] = [
  { things: [['xlamp', 2.3]], every: 46, out: [1.6, 2.2], look: 'road', loose: 0.1 },
  { things: GIFTS, every: 21, out: [2.4, 8] },
  { things: [['cane', 2.2], ['snowman', 1.7], ['cane', 1.8], ['xfence', 2.4]], every: 38, out: [3, 6], look: 'road' },
  { things: HOUSES, every: 47, out: [15, 23], look: 'road', loose: 0.35, room: 60, skip: inView },
  { things: [['xtree', 3.1], ['fir', 3.4], ['fir', 2.7], ['xtree', 2.5]], every: 34, out: [8, 14], loose: 0.8, skip: inView },
  { things: [...HOUSES, ['beacon', 4.2]], every: 72, out: [44, 62], look: 'road', loose: 0.6, room: 90, skip: inView },
];

const BULBS = ['#ff4a3a', '#ffd23a', '#3fe06a', '#3f9dff', '#ff6fd0'];
const TREES: readonly (readonly [PropName, number])[] = [['fir', 4.2], ['fir', 5.2], ['fir', 3.4]];

/** The files this track needs. */
export const winterSets = ({ jumps, bowls }: TrackPlan): SetName[] => ['xmas', 'cabins', 'winter', 'penguin', ...(jumps.some(({ gift }) => gift) ? ['bigpresent' as const] : []), ...(bowls?.length ? ['bowling' as const] : [])];

/** Winter town at night under the open sky: ice, presents, lit windows. */
export async function buildWinter(): Promise<void> {
  const here = plan;
  const snow = ground('w_snow', { roughness: 0.95, relief: 0.8 });
  const cliff = ground('w_cliff', { roughness: 0.22, relief: 1, shine: 0.7, side: THREE.DoubleSide });
  measureLand();
  const { heaven, flakes, aurora } = airOf(plan);
  buildHeaven(heaven);
  if (aurora) buildAurora(aurora);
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
        river: ground('w_ice', { roughness: 0.08, relief: 0.4, shine: 1.2, side: THREE.DoubleSide, color: '#7fd0e8' }),
        tunnel: ground('w_ice', { roughness: 0.12, relief: 0.7, shine: 1, side: THREE.DoubleSide, color: '#a8ecff' }),
        pink: ground('w_ice', { roughness: 0.2, relief: 0.9, shine: 0.85, side: THREE.DoubleSide, color: '#ff9fd4' }),
        mint: ground('w_ice', { roughness: 0.2, relief: 0.9, shine: 0.85, side: THREE.DoubleSide, color: '#8ff5dc' }),
      },
      arrows: '#ffb81c',
      pole: ground('w_candy', { roughness: 0.3, relief: 0, shine: 0.5 }),
    },
    shell: ground('w_wrap', { roughness: 0.4, side: THREE.DoubleSide, glow: 0.45 }), shellTile: 28,
    ramp: ground('w_wrap', { roughness: 0.35, relief: 1, shine: 0.4, side: THREE.DoubleSide }),
  });
  buildBulbs(BULBS);
  const weather = buildSnowfall(flakes);
  if (plan.shortcuts.some(({ kind }) => kind === 'tunnel')) {
    let dark = 0;
    onTick((dt) => {
      dark += (underRoof() - dark) * damp(5, dt);
      weather.hidden = dark > 0.5;
      shade(airOf(here).mood, dark);
    });
  }
  buildAvalanche(snow, airOf(plan), weather);
  buildTunnels({
    side: cliff, sideTile: 14, snow, snowTile: 24,
    vault: new THREE.MeshStandardMaterial({ color: '#3f8fc4', emissive: '#0e4a74', emissiveIntensity: 0.55, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false }),
    rib: ground('w_candy', { roughness: 0.3, relief: 0, shine: 0.5 }),
    bulbs: BULBS,
  });
  const props = await loadProps(winterSets(plan));
  if (plan !== here) return;
  buildPresent(props, BULBS);
  buildRows(props, ROWS);
  buildWoods(props, TREES, 420, nearHost);
  buildBowling(props);
  if (finishAt()) {
    const { x, y, z, tx, tz } = pointAt(finishAt());
    put(props, 'xarch', [{ x, y: y - 0.2, z, size: wide ? 5.9 : 4.15, turn: (Math.atan2(-tz, tx) * 180) / Math.PI + 180 }]);
  }
}
