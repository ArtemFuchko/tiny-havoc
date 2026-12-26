import * as THREE from 'three';
import { WALL_WAY, edgesAt, groundAt, mainHalf, shapes, wallAt } from '../curls';
import { ribbon } from '../ribbon';
import type { Rib } from '../sweep';
import { checkers } from '../textures';
import { RACE, TRACK_LENGTH, plan, pointAt } from '../track';
import { add } from '../world';
import { BUMPER, LIP, roadEdge } from './land';

// The road itself with everything that is fixed to it: walls to drive on, bumpers, loops, ramps, the lines of the start and the finish.
export interface WayLook {
  road: THREE.Material; // 28 m wide
  wall: THREE.Material;
  wallTile: number;
  bumper: THREE.Material;
  bumperTile: number;
  shell: THREE.Material; // the outer side of loops
  shellTile: number;
  ramp: THREE.Material; // 28 m wide
}

const WIDE = 28;
const RAMP_EDGE = 11.4;
const spread = (from: number, to: number, count: number): number[] => Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count);

function buildSurface({ road, wall, wallTile }: WayLook): void {
  ribbon(road, (metres) => {
    const edge = roadEdge(metres);
    const [left, right] = [-1, 1].map((side) => (wallAt(metres, side) ? mainHalf(metres) - WALL_WAY.foot : edge)) as [number, number];
    return spread(-left, right, 8).map((offset): Rib => [offset, 0.01, 0.5 + offset / WIDE]);
  }, { tile: WIDE });
  for (const { from, to, side } of plan.walls ?? []) {
    ribbon(wall, (metres) => {
      const foot = mainHalf(metres) - WALL_WAY.foot;
      const top = Math.abs(edgesAt(metres)[side < 0 ? 0 : 1]) + LIP;
      const ribs = spread(foot, top, 14).map((offset): Rib => [side * offset, 0.012, (offset - foot) / wallTile]);
      return side > 0 ? ribs : ribs.reverse();
    }, { tile: wallTile, from, to, along: true });
  }
}

/** Thick rounded bumpers. In a loop they are the rims of the ring. */
function buildBumpers({ bumper, bumperTile }: WayLook): void {
  const N = 7;
  for (const side of [-1, 1]) {
    ribbon(bumper, (metres) => {
      const edge = Math.abs(edgesAt(metres)[side < 0 ? 0 : 1]) + LIP;
      const deep = shapes().some(({ from, to }) => metres > from && metres < to) ? 1.1 : 0.3;
      const round = Array.from({ length: N + 1 }, (_, i): Rib => {
        const a = (i / N) * Math.PI;
        const up = Math.sin(a) ** 0.6;
        return [side * (edge - 0.1 + (BUMPER * (1 - Math.cos(a))) / 2), up * 1.25 - (i === 0 || i === N ? deep : 0), side > 0 ? i / N : 1 - i / N];
      });
      return side > 0 ? round : round.reverse();
    }, { tile: bumperTile, shadow: true });
  }
}

/** The ring needs an outer side and something to stand on. */
function buildRings({ shell, shellTile }: WayLook): void {
  for (const { from, to } of shapes()) {
    ribbon(shell, (metres) => {
      const edge = roadEdge(metres) + BUMPER * 0.6;
      return spread(edge, -edge, 4).map((offset): Rib => [offset, -1.0, 0.5 + offset / WIDE]);
    }, { tile: shellTile, from, to, shadow: true });
  }
}

/** Presents, planks or sheet metal on top of every ramp, closed in front and at the sides. */
function buildRamps({ ramp: paper }: WayLook): void {
  for (const { at, ramp = 15 } of plan.jumps) {
    const low = pointAt(at - ramp).y;
    const w = RAMP_EDGE;
    ribbon(paper, (metres) => {
      const down = Math.min(0, low - pointAt(metres).y) - 0.3;
      return [[-w - 0.02, down, 0.5 - (w - down) / WIDE], [-w, 0.07, 0.5 - w / WIDE], [0, 0.07, 0.5], [w, 0.07, 0.5 + w / WIDE], [w + 0.02, down, 0.5 + (w - down) / WIDE]];
    }, { tile: WIDE, from: at - ramp - 0.5, to: at, step: 1, shadow: true });
  }
}

function buildLine(metres: number): void {
  const { x, y, z, tx, tz } = pointAt(metres);
  const line = add(new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, roadEdge(metres) * 2).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ map: checkers(3, 22), roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 }),
  ));
  line.position.set(x, y + 0.04, z);
  line.rotation.y = Math.atan2(-tz, tx);
  line.receiveShadow = true;
}

/** Where a sprint ends; a race over laps ends at its start line. */
export const finishAt = (): number => (RACE < TRACK_LENGTH - 1 ? RACE : 0);

export function buildWay(look: WayLook): void {
  buildSurface(look);
  buildBumpers(look);
  buildRings(look);
  buildRamps(look);
  buildLine(0);
  if (finishAt()) buildLine(finishAt());
}

/** Something every so many metres on both rims of every loop. */
function alongRims(every: number, what: (metres: number, side: number, i: number) => void): void {
  for (const { from, to, long } of shapes()) {
    const count = Math.round(((to - from) * long) / every);
    for (let i = 1; i < count; i++) for (const side of [-1, 1]) what(from + ((to - from) * i) / count, side, i);
  }
}

/** Coloured bulbs around the loops. */
export function buildBulbs(colors: readonly string[], every = 5): void {
  const spots: { at: THREE.Vector3; color: THREE.Color }[] = [];
  const paints = colors.map((c) => new THREE.Color(c));
  alongRims(every, (metres, side, i) => {
    const { p, u } = groundAt(metres, side * (roadEdge(metres) + BUMPER * 0.95));
    spots.push({ at: p.addScaledVector(u, 0.9), color: paints[(i + (side > 0 ? 2 : 0)) % paints.length] as THREE.Color });
  });
  if (!spots.length) return;
  const lamps = add(new THREE.InstancedMesh(new THREE.SphereGeometry(0.62, 12, 9), new THREE.MeshBasicMaterial({ fog: false }), spots.length));
  spots.forEach(({ at, color }, i) => {
    lamps.setMatrixAt(i, new THREE.Matrix4().setPosition(at));
    lamps.setColorAt(i, color);
  });
  lamps.computeBoundingSphere();
}

/** Old tyres around the outer side of the loops, some of them painted red or white. */
export function buildTyres(every = 3.1): void {
  const spots: { place: THREE.Matrix4; color: string }[] = [];
  alongRims(every, (metres, side, i) => {
    const { p, t, u, s } = groundAt(metres, side * (roadEdge(metres) + BUMPER * 0.4));
    p.addScaledVector(u, -2.1);
    spots.push({ place: new THREE.Matrix4().makeBasis(t, u, s).setPosition(p), color: i % 6 === 0 ? '#c8322a' : i % 6 === 3 ? '#e9e4da' : i % 2 ? '#34313c' : '#2a2731' });
  });
  if (!spots.length) return;
  const tyres = add(new THREE.InstancedMesh(new THREE.TorusGeometry(1.05, 0.52, 10, 20), new THREE.MeshStandardMaterial({ roughness: 0.85 }), spots.length));
  spots.forEach(({ place, color }, i) => {
    tyres.setMatrixAt(i, place);
    tyres.setColorAt(i, new THREE.Color(color));
  });
  tyres.castShadow = tyres.receiveShadow = true;
  tyres.computeBoundingSphere();
}
