import * as THREE from 'three';
import { buildArrows, rampSides } from '../jumps';
import { HALF } from '../road';
import { beside, sweep } from '../sweep';
import { CURB_WIDTH, RAIL, TRACK_LENGTH, plan, pointAt, routeInfo } from '../track';
import { add } from '../world';
import { paperSheet } from './surfaces';

// What carries the paper road where it is not lying on the wood.
const EDGE = HALF + CURB_WIDTH;
const LOW = 1.2; // a road lower than this lies on the desk

const cardboard = (): THREE.MeshStandardMaterial => new THREE.MeshStandardMaterial({ color: '#ea9a3c', roughness: 0.7, side: THREE.DoubleSide });

/** Books carry the straight before the big jump and the place where the cars land. */
export const onBooks = (metres: number): boolean => {
  const p = pointAt(metres);
  return Math.abs(p.z) < 3 && ((p.x > -178 && p.x < 8) || (p.x > 34 && p.x < 96)) && p.y < 21;
};

/** Thick cardboard under the raised road. */
function buildBoard(): void {
  const board = cardboard();
  const flat = (metres: number): boolean => pointAt(metres).y < LOW || onBooks(metres);
  sweep([[-EDGE, -0.12, 0], [-RAIL - 1, -0.12, 0.1], [-RAIL - 1, -2.4, 0.2], [RAIL + 1, -2.4, 0.8], [RAIL + 1, -0.12, 0.9], [EDGE, -0.12, 1]], board, { tile: 40, shadow: true, skip: flat });
  // Thin sides of the sheet on the desk and on the books.
  const paper = new THREE.MeshStandardMaterial({ color: '#e9dfc4', roughness: 0.85, side: THREE.DoubleSide });
  for (const s of [-1, 1]) sweep([[s * EDGE, 0.13, 0], [s * (EDGE + 0.15), -0.75, 1]], paper, { tile: 26, skip: (metres) => !flat(metres) });
}

/** Closing faces at both ends of a hole. */
function buildEnds(): void {
  const face = cardboard();
  for (const { at, gap, lift = 2.3 } of plan.jumps) {
    for (const metres of [at, at + gap]) {
      let edge = metres;
      while (!pointAt(edge).solid) edge += metres === at ? -0.25 : 0.25;
      const p = pointAt(edge);
      const tall = metres === at ? lift + 0.9 : Math.min(1.2, p.y + 0.2);
      const wall = add(new THREE.Mesh(new THREE.PlaneGeometry(EDGE * 2, tall), face));
      wall.position.copy(beside(p, 0, -tall / 2 - 0.02));
      wall.rotation.y = Math.atan2(-p.tz, p.tx) + Math.PI / 2;
    }
  }
}

/** Paper lanes that lead into the pencil case and onto the ruler. */
function buildLanes(): void {
  const paper = paperSheet() as THREE.MeshStandardMaterial;
  paper.side = THREE.DoubleSide;
  plan.shortcuts.forEach(({ kind }, i) => {
    const route = i + 1;
    const { from, to, half } = routeInfo(route);
    const w = half + 1.5;
    const lane = (a: number, b: number): void => sweep([[-w, -0.8, 0.2], [-w, 0.05, 0.24], [w, 0.05, 0.76], [w, -0.8, 0.8]], paper, { tile: 26, route, from: a, to: b });
    if (kind === 'case') {
      lane(from + 1, to - 1);
      sweep([[-w - 0.4, -0.1, 0], [-w - 0.4, -2.3, 0.2], [w + 0.4, -2.3, 0.8], [w + 0.4, -0.1, 1]], cardboard(), { tile: 40, route, from: from + 18, to: to - 16, shadow: true });
      return;
    }
    lane(from + 1, from + 26);
    lane(to - 44, to - 1);
  });
}

export function buildDeck(): void {
  buildBoard();
  rampSides(cardboard(), EDGE);
  buildEnds();
  buildArrows('#ff8a14');
  buildLanes();
}

/** Another part of the road passes here, so nothing may stand in the way. */
function roadBelow(metres: number, x: number, z: number): boolean {
  for (let other = 0; other < TRACK_LENGTH; other += 4) {
    const away = Math.abs(other - metres);
    if (Math.min(away, TRACK_LENGTH - away) < 70) continue;
    const p = pointAt(other);
    if (Math.hypot(p.x - x, p.z - z) < RAIL + 16) return true;
  }
  return false;
}

export interface Support { x: number; z: number; tall: number; turn: number }
/** Places for the book stacks under the cardboard. */
export function supports(): Support[] {
  const spots: Support[] = [];
  const stand = (metres: number, route: number): void => {
    const p = pointAt(metres, route);
    if (p.solid && p.y > 4 && (route || !roadBelow(metres, p.x, p.z))) spots.push({ x: p.x, z: p.z, tall: p.y - 2.4, turn: (Math.atan2(-p.tz, p.tx) * 180) / Math.PI + 90 });
  };
  for (let metres = 190; metres < TRACK_LENGTH; metres += 36) if (!onBooks(metres)) stand(metres, 0);
  plan.shortcuts.forEach(({ kind }, i) => {
    const { from, to } = routeInfo(i + 1);
    if (kind === 'case') for (const k of [-22, 24]) stand((from + to) / 2 + k, i + 1);
  });
  return spots;
}
