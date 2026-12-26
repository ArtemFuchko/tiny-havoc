import * as THREE from 'three';
import { clamp } from '../../core/math';
import { plan, pointAt, routeInfo } from '../track';
import { add } from '../world';
import { distanceToMain } from './roads';

// A frozen lake around every way that crosses one: level dark ice with a shore of snow, nothing stands on it.
const SHORE = 26; // metres of land between the lake and the main road
const SOFT = 16; // metres in which the shore goes down
const WIDE = 0.24; // of its length, to each side of the way
const RIVER = 34; // metres to each side
const UNDER = 0.3; // the way lies this much higher
const CELL = 8;

interface Lake { x: number; z: number; tx: number; tz: number; long: number; wide: number; y: number; route: number }
let lakes: Lake[] = [];
/** Looks where lakes are on this track. Call it after the roads have been measured. */
export function findLakes(): void {
  lakes = plan.shortcuts.flatMap(({ kind }, i) => {
    if (kind !== 'lake' && kind !== 'river') return [];
    const { from, to, scale } = routeInfo(i + 1);
    const { x, y, z, tx, tz } = pointAt((from + to) / 2, i + 1);
    const long = (to - from) / scale;
    return [{ x, y, z, tx, tz, long: long * (kind === 'river' ? 0.46 : 0.4), wide: kind === 'river' ? RIVER : long * WIDE, route: i + 1 }];
  });
}

/** How deep inside a lake a place is, 0 on land to 1, and the height of the ice there. */
export function lakeAt(x: number, z: number): { deep: number; y: number } {
  for (const lake of lakes) {
    const [dx, dz] = [x - lake.x, z - lake.z];
    const [along, aside] = [(dx * lake.tx + dz * lake.tz) / lake.long, (dz * lake.tx - dx * lake.tz) / lake.wide];
    const share = Math.hypot(along, aside);
    if (share > 1.2) continue;
    const ragged = 0.05 * Math.sin(Math.atan2(aside, along) * 7 + 1) + 0.03 * Math.sin(Math.atan2(aside, along) * 13);
    const margin = Math.min((1 + ragged - share) * lake.wide, distanceToMain(x, z) - SHORE);
    if (margin > 0) return { deep: clamp(margin / SOFT, 0, 1), y: lake.y - UNDER };
  }
  return { deep: 0, y: 0 };
}

export function buildLakes(ice: THREE.Material, tile: number): void {
  for (const { x, y, z, long, wide } of lakes) {
    const reach = Math.max(long, wide) + 2 * CELL;
    const n = Math.ceil((reach * 2) / CELL);
    const position: number[] = [];
    const uv: number[] = [];
    const index: number[] = [];
    for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) {
      const [px, pz] = [x - reach + i * CELL, z - reach + k * CELL];
      if (![0, 1, 2, 3].some((c) => lakeAt(px + (c % 2) * CELL, pz + (c >> 1) * CELL).deep > 0)) continue;
      const a = position.length / 3;
      for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) {
        position.push(px + u * CELL, y - UNDER, pz + v * CELL);
        uv.push((px + u * CELL) / tile, -(pz + v * CELL) / tile);
      }
      index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geometry.setIndex(index);
    geometry.computeVertexNormals();
    add(new THREE.Mesh(geometry, ice)).receiveShadow = true;
  }
}
