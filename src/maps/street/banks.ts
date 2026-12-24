import * as THREE from 'three';
import { reflections } from '../../core/renderer';
import { HALF, forkHere } from '../road';
import { buildPlanks } from '../shortcuts';
import { beside, sweep, type Rib } from '../sweep';
import { RAIL, TRACK_LENGTH, plan, pointAt, routeInfo } from '../track';
import { add } from '../world';
import { CROSSING, DRAIN, HOLE, PUDDLE, TUNNEL, bumps } from './ground';
import { frozenWater, icyAsphalt, wallStones } from './surfaces';

const inTunnel = (metres: number): boolean => metres > TUNNEL.from - 2 && metres < TUNNEL.to + 2;

/** Snow pushed aside by a plough lies along the road instead of a guardrail. */
function buildBanks(snow: THREE.MeshLambertMaterial): void {
  const plain = snow.clone();
  Object.assign(plain, { vertexColors: false, side: THREE.DoubleSide });
  /** Lumpy, and lower and lower towards every opening. */
  const lumps = (seed: number, ribs: readonly Rib[], ends: (metres: number) => boolean) => (metres: number, rib: number): readonly [number, number] => {
    const near = [0, 2, 4, 6].find((k) => ends(metres + k) || ends(metres - k)) ?? 8;
    const rise = ribs[rib]?.[1] ?? 0;
    const drop = rise > 0 ? -rise * (1 - near / 8) * 1.1 : 0;
    if (rib === 0 || rib === ribs.length - 1) return [0, drop];
    const lap = Math.min(metres, TRACK_LENGTH - metres);
    return [(bumps(metres + seed, rib * 7, 5) - 0.5) * 1.1, drop + ((bumps(metres, seed + rib, 7) * 1.7 + bumps(metres, seed, 23) * 1.2 - 0.9) * Math.min(1, lap / 8) * near) / 8];
  };
  for (const s of [-1, 1]) {
    // Flat shoulder first: it hides the gap between the curb and the snow around.
    sweep([[s * (HALF + 1.5), 0.04, 0], [s * RAIL, 0.16, 0.12], [s * (RAIL + 2.2), -1.6, 0.2]], plain, { tile: 46, skip: (metres) => forkHere(metres, s) });
    const ribs: readonly Rib[] = [[s * (RAIL - 1.1), 0, 0], [s * (RAIL - 0.4), 1.1, 0.03], [s * (RAIL + 0.9), 1.9, 0.07], [s * (RAIL + 2.6), 1.3, 0.11], [s * (RAIL + 4.6), -2.2, 0.2]];
    const skip = (metres: number): boolean => inTunnel(metres) || forkHere(metres, s) || !pointAt(metres).solid;
    sweep(ribs, plain, { tile: 46, shadow: true, wave: lumps(s * 40 + 60, ribs, skip), skip });
  }
  plan.shortcuts.forEach(({ kind }, i) => {
    if (kind !== 'boot') return;
    const { from, to, half } = routeInfo(i + 1);
    const share = (metres: number): number => (metres - from) / (to - from);
    const skip = (metres: number): boolean => share(metres) < 0.16 || share(metres) > 0.86 || (share(metres) > 0.28 && share(metres) < 0.72);
    for (const s of [-1, 1]) {
      const h = half + 1.4;
      const ribs: readonly Rib[] = [[s * h, 0, 0], [s * (h + 0.6), 1, 0.03], [s * (h + 1.7), 1.6, 0.07], [s * (h + 3), 0.9, 0.1], [s * (h + 4.6), -2, 0.2]];
      sweep(ribs, plain, { tile: 46, route: i + 1, from, to, shadow: true, wave: lumps(s * 9 + 20, ribs, skip), skip });
    }
  });
}

/** Packed snow under every ramp, and stone walls at the ends of the open hole. */
function buildJumps(): void {
  const wall = wallStones();
  wall.repeat.set(3, 1);
  const stone = new THREE.MeshLambertMaterial({ map: wall, side: THREE.DoubleSide });
  const ice = new THREE.MeshLambertMaterial({ color: '#b9d2ff', emissive: '#1d3570', side: THREE.DoubleSide });
  const EDGE = RAIL + 2.2;
  plan.jumps.forEach(({ at, gap, ramp = 15, lift = 2.3 }) => {
    const overTunnel = Math.abs(at + gap / 2 - CROSSING.high) < HOLE.half;
    for (const s of [-1, 1]) sweep([[s * EDGE, 0.05, 0], [s * (EDGE + 0.6), -lift - 0.8, 1]], ice, { tile: 9, from: at - ramp, to: at });
    for (const metres of [at, at + gap]) {
      let edge = metres;
      while (!pointAt(edge).solid) edge += metres === at ? -0.25 : 0.25;
      const p = pointAt(edge);
      const tall = overTunnel ? (metres === at ? lift + 1.6 : 1.6) : p.y + 2;
      const face = add(new THREE.Mesh(new THREE.PlaneGeometry(EDGE * 2, tall), overTunnel ? ice : stone));
      face.position.copy(beside(p, 0, -tall / 2 - 0.02));
      face.rotation.y = Math.atan2(-p.tz, p.tx) + Math.PI / 2;
    }
  });
}

/** Bright arrows on the last metres of every ramp. */
function buildArrows(): void {
  const paint = new THREE.MeshBasicMaterial({ color: '#ffc02e', polygonOffset: true, polygonOffsetFactor: -4, side: THREE.DoubleSide });
  for (const { at, ramp = 15 } of plan.jumps) {
    for (const k of [0.12, 0.42, 0.72]) {
      const start = at - ramp + ramp * k;
      for (const s of [-1, 1]) {
        const position: number[] = [];
        for (const [m, o] of [[0, 7.5], [2.4, 7.5], [3.6, 0], [6, 0]] as const) position.push(...beside(pointAt(Math.min(at - 0.2, start + m)), s * o, 0.06).toArray());
        const geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
        geometry.setIndex([0, 1, 2, 1, 3, 2]);
        add(new THREE.Mesh(geometry, paint));
      }
    }
  }
}

function iceSheet(w: number, d: number): THREE.Mesh {
  const map = frozenWater();
  map.repeat.set(w / 40, d / 40);
  return add(new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map, roughness: 0.12, envMap: reflections, envMapIntensity: 0.45 })));
}

function buildIce(): void {
  const p = pointAt(PUDDLE.at);
  const puddle = iceSheet(PUDDLE.half * 2 + 6, PUDDLE.side * 2 + 6);
  puddle.position.set(p.x, -0.35, p.z);
  puddle.rotation.y = Math.atan2(-p.tz, p.tx);
  const { left, right, back, front, floor } = DRAIN;
  const [w, d] = [right - left + 8, front - back + 8];
  const water = iceSheet(w, d);
  water.position.set((left + right) / 2, floor + 1.4, (back + front) / 2);
  const stone = wallStones();
  stone.repeat.set(5, 1);
  const wall = new THREE.MeshLambertMaterial({ map: stone, side: THREE.DoubleSide });
  for (const [x, z, long, turn] of [[left - 2.4, (back + front) / 2, d - 3, Math.PI / 2], [right + 2.4, (back + front) / 2, d - 3, Math.PI / 2], [(left + right) / 2, back - 2.4, w - 3, 0], [(left + right) / 2, front + 2.4, w - 3, 0]] as const) {
    const side = add(new THREE.Mesh(new THREE.PlaneGeometry(long, 16), wall));
    side.position.set(x, floor + 7.4, z);
    side.rotation.y = turn;
  }
}

/** Narrow road of the way through the boot. */
function buildLane(route: number): void {
  const { from, to, half } = routeInfo(route);
  const w = half + 2;
  const road = icyAsphalt();
  road.side = THREE.DoubleSide;
  sweep([[-w, -1.2, 0.2], [-w, 0.05, 0.24], [w, 0.05, 0.76], [w, -1.2, 0.8]], road, { tile: 26, route, from: from + 1, to: to - 1 });
}

/** Frozen boards with snow along both edges. */
function buildPlank(route: number, snow: THREE.MeshLambertMaterial): void {
  buildPlanks(route, '#b08468', 0.4);
  const { from, to, half } = routeInfo(route);
  const plain = snow.clone();
  Object.assign(plain, { vertexColors: false, side: THREE.DoubleSide });
  for (const s of [-1, 1]) {
    const w = half + 0.5;
    sweep([[s * (w - 1.7), 0.03, 0], [s * (w - 0.9), 0.35, 0.02], [s * w, 0.3, 0.04], [s * (w + 0.25), -0.5, 0.06]], plain, {
      tile: 46, route, from: from + 12, to: to - 12, wave: (metres, rib) => [rib < 2 ? -s * bumps(metres, rib + s * 9, 4) * 1.4 : 0, 0],
    });
  }
}

export function buildBorders(snow: THREE.MeshLambertMaterial): void {
  buildBanks(snow);
  buildJumps();
  buildArrows();
  buildIce();
  plan.shortcuts.forEach(({ kind }, i) => (kind === 'planks' ? buildPlank(i + 1, snow) : buildLane(i + 1)));
}
