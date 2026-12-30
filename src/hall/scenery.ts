import * as THREE from 'three';
import type { WorldId } from '../career/worlds';
import { touchMode } from '../core/input';
import { put, spot, type Place, type Props } from '../maps/kit';
import { buildDome } from '../maps/open/heaven';
import { glowTexture, seeded } from '../maps/textures';
import { add } from '../maps/world';
import { layEdge, layGround, type Rib } from '../town/pave';
import { LOOKS, type Look } from './looks';
import { GIANT } from './places';

// What lies around the statues: a plaza with a rim of stones, land, a wood behind it, the sky, and something small that floats in the air.
const PLAZA = { x: -0.9, long: 11.4, wide: 13.2 }; // metres from its middle to its edges
const LAND = 95;
const RIBS: readonly Rib[] = [[-0.3, -0.02, 0.1], [-0.22, 0.16, 0.3], [-0.05, 0.22, 0.5], [0.24, 0.2, 0.8], [0.42, -0.03, 1]];

/** Around the plaza, neither round nor square. */
const outline = (grow = 0): { x: number; z: number }[] => Array.from({ length: 72 }, (_, i) => {
  const a = -(i / 72) * Math.PI * 2;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const r = (Math.abs(c) ** 3 + Math.abs(s) ** 3) ** (-1 / 3);
  return { x: PLAZA.x + c * r * (PLAZA.long + grow), z: s * r * (PLAZA.wide + grow) };
});

function buildGround(look: Look): void {
  const fan = (points: { x: number; z: number }[]): number[] => points.flatMap((p, i) => {
    const q = points[(i + 1) % points.length] ?? p;
    return [PLAZA.x, 0, p.x, p.z, q.x, q.z];
  });
  layGround(look.plaza(), { triangles: fan(outline()), lines: [] }, 0, look.tile);
  layGround(look.land(), { triangles: fan(outline(LAND)), lines: [] }, -0.05, look.landTile);
  layEdge(look.rim(), [{ points: outline().reverse(), closed: true }], RIBS, 4);
}

function buildWood(look: Look, props: Props): void {
  const random = seeded(41);
  const taken: { x: number; z: number; r: number }[] = [{ x: GIANT.x - 1, z: GIANT.z, r: 6 }, ...look.things.map(([, x, z, size]) => ({ x, z, r: 2.6 * size }))];
  for (const [what, many, from, to] of look.wood) {
    const places: Place[] = [];
    for (let tries = 0; places.length < many && tries < many * 30; tries++) {
      // A half ring behind the plaza, it opens towards the player.
      const a = (random() - 0.5) * 2 * 2.1;
      const far = 1.13 + random() ** 1.5 * 1.5;
      const [x, z] = [PLAZA.x - Math.cos(a) * PLAZA.long * far - 1, Math.sin(a) * PLAZA.wide * far * 1.08];
      const size = from + random() * (to - from);
      if (taken.some((t) => Math.hypot(t.x - x, t.z - z) < t.r + size * 0.9)) continue;
      taken.push({ x, z, r: size * 0.9 });
      places.push(spot(x, -0.05, z, size, random() * 360));
    }
    put(props, what, places, true);
  }
  for (const [what, x, z, size, turn] of look.things) put(props, what, [spot(x, 0, z, size, turn)], touchMode);
}

interface Motes { points: THREE.Points; move: (time: number) => void }
const known = new Map<WorldId, Motes>(); // they stay in memory, there are only a few
/** Snow that falls, sparks that rise, fireflies that roam. */
function motesOf({ motes: { kind, color, size } }: Look): Motes {
  const [many, wide, high] = [touchMode ? 90 : 160, 34, 11];
  const random = seeded(67);
  const home = Array.from({ length: many }, () => [random(), random(), random(), random()] as const);
  const places = new THREE.BufferAttribute(new Float32Array(many * 3), 3);
  const paint = new THREE.PointsMaterial({ map: glowTexture(), color, size, transparent: true, depthWrite: false, fog: false, blending: kind === 'fall' ? THREE.NormalBlending : THREE.AdditiveBlending });
  const points = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', places), paint);
  points.frustumCulled = false;
  const speed = { fall: -0.09, rise: 0.12, roam: 0.012 }[kind];
  const move = (time: number): void => {
    home.forEach(([a, b, c, d], i) => {
      const y = (((b + time * speed * (0.6 + d * 0.8)) % 1) + 1) % 1;
      const drift = kind === 'roam' ? 1.6 : 0.5;
      places.setXYZ(i, (a - 0.5) * wide + Math.sin(time * (0.3 + d * 0.5) + i) * drift, kind === 'rise' && y > 0.35 + d * 0.65 ? -5 : 0.3 + y * high, (c - 0.5) * wide * 1.2 + Math.cos(time * (0.4 + a * 0.4) + i * 2) * drift);
    });
    places.needsUpdate = true;
    if (kind === 'roam') paint.opacity = 0.75 + 0.25 * Math.sin(time * 1.7);
  };
  return { points, move };
}

/** Builds everything into the current group; what comes back moves it. */
export function buildScenery(id: WorldId, props: Props): (time: number) => void {
  const look = LOOKS[id];
  buildGround(look);
  buildWood(look, props);
  buildDome({ ...look.sky, ranges: [] }).rotation.y = Math.PI; // the seam of its picture lies behind the player
  const motes = known.get(id) ?? motesOf(look);
  known.set(id, motes);
  add(motes.points);
  return motes.move;
}
