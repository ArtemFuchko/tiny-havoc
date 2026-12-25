import * as THREE from 'three';
import { freePart } from '../borders';
import { HALF } from '../road';
import { beside, sweep, type Rib } from '../sweep';
import { RAIL, TRACK_LENGTH, plan, pointAt, routeInfo } from '../track';
import { halo } from '../pieces';
import { addRoof } from '../roofs';
import { add } from '../world';
import { FLOOR } from './room';
import { metalRoad, timber } from './surfaces';

// The road stands on a wooden table: thick edges, legs down to the floor, bare ends at the pit.
const EDGE = RAIL + 0.9;
const THICK = 3.2;
export const ON_CAR = { from: 385, to: 578 }; // here the road lies on the red car, so there are no legs

/** Shoulder between the curb and the rail, side board and underside. */
function buildTable(): void {
  const board = timber(1, 1);
  board.side = THREE.DoubleSide;
  for (const s of [-1, 1]) {
    const ribs: readonly Rib[] = [[s * (HALF - 0.1), -0.05, 0], [s * EDGE, -0.05, 0.3], [s * EDGE, -THICK, 0.6]];
    sweep(ribs, board, { tile: 12, shadow: true });
  }
  sweep([[EDGE, -THICK, 0], [-EDGE, -THICK, 3]], board, { tile: 12 });
}

/** Closing boards at both ends of every hole. */
function buildEnds(): void {
  const board = timber(1, 3);
  board.side = THREE.DoubleSide;
  for (const { at, gap } of plan.jumps) {
    for (const metres of [at, at + gap]) {
      let edge = metres;
      while (!pointAt(edge).solid) edge += metres === at ? -0.25 : 0.25;
      const p = pointAt(edge);
      const tall = metres === at ? THICK + 2.8 : THICK;
      const face = add(new THREE.Mesh(new THREE.PlaneGeometry(EDGE * 2, tall), board));
      face.position.copy(beside(p, 0, -tall / 2 - 0.02));
      face.rotation.y = Math.atan2(-p.tz, p.tx) + Math.PI / 2;
      face.castShadow = true;
    }
  }
}

function buildLegs(): void {
  const spots: THREE.Matrix4[] = [];
  for (let metres = 8; metres < TRACK_LENGTH; metres += 34) {
    const p = pointAt(metres);
    if (!p.solid || (metres > ON_CAR.from && metres < ON_CAR.to)) continue;
    const top = p.y - THICK + 0.3;
    const turn = Math.atan2(-p.tz, p.tx);
    for (const s of [-1, 1]) {
      const at = beside(p, s * (EDGE - 3.4));
      spots.push(new THREE.Matrix4().makeRotationY(turn).scale(new THREE.Vector3(5, top - FLOOR, 5)).setPosition(at.x, (top + FLOOR) / 2, at.z));
    }
    spots.push(new THREE.Matrix4().makeRotationY(turn).scale(new THREE.Vector3(3.6, 5, EDGE * 2 - 6)).setPosition(p.x, top - 6, p.z));
  }
  const legs = add(new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), timber(1, 3), spots.length));
  spots.forEach((m, i) => legs.setMatrixAt(i, m));
  legs.castShadow = legs.receiveShadow = true;
  legs.frustumCulled = false;
}

/** Bent sheet metal on top of a ramp, a little narrower than the road. */
function buildRamps(): void {
  const metal = metalRoad() as THREE.MeshStandardMaterial;
  metal.side = THREE.DoubleSide;
  for (const { at, ramp = 15 } of plan.jumps) {
    const w = HALF - 0.4;
    sweep([[-w - 0.1, -0.2, 0], [-w, 0.09, 0.02], [w, 0.09, 0.98], [w + 0.1, -0.2, 1]], metal, { tile: 26, from: at - ramp - 1, to: at });
  }
}

/** Metal plates that lead from the road to both ends of the wrench. */
function buildPlates(route: number, metal: THREE.Material): void {
  const { from, to, half, own } = routeInfo(route);
  const w = half + 0.9;
  for (const [a, b] of [[from + 1, own.from + 10], [own.to - 10, to - 1]] as const) {
    sweep([[-w, -1.2, 0], [-w, 0.06, 0.05], [w, 0.06, 0.95], [w, -1.2, 1], [-w, -1.2, 0]], metal, { tile: 24, route, from: a, to: b, shadow: true });
  }
}

const pipeRadius = (route: number): number => routeInfo(route).half + 2.6;
/** The pipe starts where it fits beside the main road. */
export const pipePart = (route: number): { from: number; to: number } => freePart(route, pipeRadius(route) + 0.8);

/** Rusty pipe around a shortcut: a ribbed tunnel with thick lips. */
function buildPipe(route: number, rust: THREE.Material): void {
  const { from, to, half } = routeInfo(route);
  const r = pipeRadius(route);
  const arc = (radius: number, a0: number, a1: number, n: number): Rib[] => Array.from({ length: n + 1 }, (_, i) => {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    return [Math.cos(a) * radius, Math.sin(a) * radius + 3.4, i / n];
  });
  const ends = pipePart(route);
  addRoof({ route, ...ends, half: r, spring: 3.4, top: 3.4 + r });
  sweep(arc(r, -90, 270, 26), rust, { tile: 24, route, ...ends, shadow: true });
  // Collars: thick lips at both mouths and two bands in the middle, closed with flat rings.
  for (const [k, w] of [[0, 5], [0.33, 2.5], [0.66, 2.5], [1, 5]] as const) {
    const start = ends.from + (ends.to - ends.from - w) * k;
    sweep(arc(r + 1, -90, 270, 26), rust, { tile: 24, route, from: start, to: start + w, shadow: true });
    for (const metres of [start, start + w]) {
      const p = pointAt(metres, route);
      const ring = add(new THREE.Mesh(new THREE.RingGeometry(r - 0.05, r + 1, 26), rust));
      ring.position.copy(beside(p, 0, 3.4));
      ring.rotation.y = Math.atan2(-p.tz, p.tx) + Math.PI / 2;
    }
  }
  // Caged lamps under the roof: without them the pipe is a dark hole.
  const bulbs: THREE.Matrix4[] = [];
  const cages: THREE.Matrix4[] = [];
  for (let metres = ends.from + 9; metres < ends.to - 4; metres += 15) {
    const p = beside(pointAt(metres, route), 0, 3.2 + r);
    halo(p.x, p.y - 0.8, p.z, 13, '#ffb45c', 0.8);
    halo(p.x, p.y - r + 0.6, p.z, 24, '#ff9a3c', 0.22);
    bulbs.push(new THREE.Matrix4().makeScale(1, 0.8, 1).setPosition(p.x, p.y - 0.7, p.z));
    cages.push(new THREE.Matrix4().setPosition(p.x, p.y, p.z));
  }
  const copies = (shape: THREE.BufferGeometry, material: THREE.Material, places: readonly THREE.Matrix4[]): void => {
    const mesh = add(new THREE.InstancedMesh(shape, material, places.length));
    places.forEach((place, i) => mesh.setMatrixAt(i, place));
  };
  copies(new THREE.SphereGeometry(0.85, 14, 10), new THREE.MeshBasicMaterial({ color: '#fff0c0' }), bulbs);
  copies(new THREE.CylinderGeometry(0.6, 1.25, 0.8, 14), new THREE.MeshStandardMaterial({ color: '#33313c', roughness: 0.6 }), cages);
  // Flat bottom to drive on, from wall to wall, open at both ends.
  const w = half + 1.7;
  sweep([[-w, -2.4, 0], [-w, 0.03, 0.05], [w, 0.03, 0.95], [w, -2.4, 1]], rust, { tile: 24, route, from: from + 1, to: to - 1 });
}

export function buildDeck(): void {
  buildTable();
  buildEnds();
  buildLegs();
  buildRamps();
  const rust = metalRoad() as THREE.MeshStandardMaterial;
  rust.color.set('#e29a66');
  rust.emissive.set('#8a4c22'); // the glow of the lamps inside the pipe
  rust.emissiveMap = rust.map;
  rust.emissiveIntensity = 0.9;
  rust.side = THREE.DoubleSide;
  plan.shortcuts.forEach(({ kind }, i) => (kind === 'pipe' ? buildPipe(i + 1, rust) : buildPlates(i + 1, rust)));
}
