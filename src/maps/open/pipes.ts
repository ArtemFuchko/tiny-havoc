import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { groundAt } from '../curls';
import { put, type Place, type Props } from '../kit';
import { PIPE, isPipe, rolledAt } from '../pipes';
import { ribbon, type Rib } from '../ribbon';
import { pointAt, routeCount, routeInfo } from '../track';
import { add } from '../world';
import { roadEdge } from './land';

// What makes a rolled up road a pipe: its outer side, thick collars around it, blocks that keep it from rolling away. The way itself is drawn by `lanes`.
const THICK = 0.7;
const EVERY = 17; // metres between two collars
const RIBS = 26;
export interface PipeLook { shell: THREE.Material; collar: THREE.Material; mouth: THREE.Material }

/** A thick band around the pipe, from one edge of its slit to the other. */
function collar(route: number, metres: number, thick: number): THREE.BufferGeometry {
  const edge = roadEdge(metres, route) + 0.4;
  const line = Array.from({ length: 29 }, (_, i) => {
    const { p, u } = groundAt(metres, edge * (i / 14 - 1), route);
    return p.addScaledVector(u, -THICK - thick * 0.35);
  });
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line), 56, thick, 8);
}

export function buildPipes({ shell, collar: steel, mouth }: PipeLook, props: Props): void {
  for (let route = 1; route < routeCount(); route++) {
    if (!isPipe(route)) continue;
    const { own, scale } = routeInfo(route);
    const [from, to] = [own.from + (PIPE.lead + 6) * scale, own.to - (PIPE.lead + 6) * scale];
    ribbon(shell, (metres) => Array.from({ length: RIBS + 1 }, (_, i): Rib => {
      const offset = roadEdge(metres, route) * (1 - (2 * i) / RIBS);
      return [offset, -THICK * Math.min(1, rolledAt(metres, route) * 3), offset / 14];
    }), { tile: 14, route, from, to, along: true, shadow: true });
    const whole = [own.from, own.to].map((end, i) => end + (i ? -1 : 1) * (PIPE.lead + PIPE.roll) * scale) as [number, number];
    const count = Math.round((whole[1] - whole[0]) / scale / EVERY);
    const places = Array.from({ length: count + 1 }, (_, i) => whole[0] + ((whole[1] - whole[0]) * i) / count);
    for (const [paint, ends] of [[mouth, true], [steel, false]] as const) {
      const bands = places.filter((_, i) => (i === 0 || i === count) === ends).map((metres) => collar(route, metres, ends ? 0.95 : 0.62));
      if (!bands.length) continue;
      const mesh = add(new THREE.Mesh(mergeGeometries(bands), paint));
      mesh.castShadow = mesh.receiveShadow = true;
    }
    const blocks = places.filter((_, i) => i % 2 === 0).flatMap((metres) => [-1, 1].map((side): Place => {
      const { x, y, z, tx, tz } = pointAt(metres, route);
      const aside = side * PIPE.radius * 0.97;
      return { x: x - tz * aside, y: y - 0.2, z: z + tx * aside, size: 1.75, turn: (Math.atan2(-tz, tx) * 180) / Math.PI };
    }));
    put(props, 'yardblock', blocks);
  }
}
