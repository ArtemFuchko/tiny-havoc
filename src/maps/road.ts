import * as THREE from 'three';
import { scene } from '../core/renderer';
import { asphalt, checkers, curbStripes, grass } from './textures';
import { CURB_WIDTH, RAIL, TRACK_LENGTH, TRACK_WIDTH, onRoute, pointAt, routeCount, routeInfo } from './track';

const HALF = TRACK_WIDTH / 2;
/** Point of a cross-section: sideways offset, height, texture coordinate. */
type Rib = readonly [offset: number, height: number, u: number];

/** Where a rail on this side has to open for a shortcut. */
function forkHere(metres: number, side: number): boolean {
  const p = pointAt(metres);
  for (let i = 1; i < routeCount(); i++) {
    const { half } = routeInfo(i);
    if (!onRoute(metres, i)) continue;
    const q = pointAt(metres, i);
    const offset = (q.z - p.z) * p.tx - (q.x - p.x) * p.tz;
    if (Math.sign(offset) === side && Math.abs(offset) > RAIL - half - 3 && Math.abs(offset) < RAIL + half + 3) return true;
  }
  return false;
}

/** Sweeps a cross-section along the whole track, leaving out the holes. */
function sweep(ribs: readonly Rib[], tile: number, material: THREE.Material, shadow = false, skip?: (metres: number) => boolean): void {
  const steps = Math.round(TRACK_LENGTH);
  const n = ribs.length;
  const repeats = Math.round(TRACK_LENGTH / tile);
  const position: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const metres = (i / steps) * TRACK_LENGTH;
    const p = pointAt(metres);
    const missing = !pointAt(metres + 0.5).solid || skip?.(metres);
    ribs.forEach(([offset, height, u], k) => {
      position.push(p.x - p.tz * offset, p.y + height, p.z + p.tx * offset);
      uv.push(u, (i / steps) * repeats);
      if (i === steps || k === n - 1 || missing) return;
      const a = i * n + k;
      index.push(a, a + 1, a + n, a + 1, a + n + 1, a + n);
    });
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.receiveShadow = true;
  mesh.castShadow = shadow;
  mesh.frustumCulled = false;
  scene.add(mesh);
}

function buildGround(): void {
  const map = grass();
  map.repeat.set(90, 70);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1300, 1000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map }));
  ground.position.y = -0.05;
  ground.receiveShadow = true;
  scene.add(ground);
}

function buildRails(): void {
  const steel = new THREE.MeshStandardMaterial({ color: '#8d8890', roughness: 0.5, metalness: 0.35, side: THREE.DoubleSide });
  for (const side of [-1, 1]) {
    for (const y of [0.55, 1.08]) {
      const at = (out: number, h: number): Rib => [side * (RAIL + out), y + h, 0];
      sweep([at(0.06, -0.2), at(-0.08, -0.11), at(0.02, 0), at(-0.08, 0.11), at(0.06, 0.2)], 10, steel, true, (metres) => forkHere(metres, side));
    }
  }
  const count = Math.round(TRACK_LENGTH / 5);
  const posts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.26, 1.45, 0.26), new THREE.MeshStandardMaterial({ color: '#5d5450', roughness: 0.8 }), count * 2);
  const m = new THREE.Matrix4();
  for (let i = 0; i < count; i++) {
    const p = pointAt((i / count) * TRACK_LENGTH);
    [-1, 1].forEach((side, k) => {
      const offset = side * (RAIL + 0.2);
      m.makeRotationY(Math.atan2(-p.tz, p.tx)).setPosition(p.x - p.tz * offset, p.solid && !forkHere((i / count) * TRACK_LENGTH, side) ? p.y + 0.68 : -50, p.z + p.tx * offset);
      posts.setMatrixAt(i * 2 + k, m);
    });
  }
  posts.castShadow = true;
  posts.frustumCulled = false;
  scene.add(posts);
}

function buildStartLine(): void {
  const start = pointAt(0);
  const line = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, TRACK_WIDTH).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ map: checkers(3, 22), roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 }),
  );
  line.position.set(start.x, start.y + 0.03, start.z);
  line.rotation.y = Math.atan2(-start.tz, start.tx);
  line.receiveShadow = true;
  scene.add(line);
}

/** Planks of a narrow shortcut. */
function buildShortcuts(): void {
  const wood = new THREE.MeshStandardMaterial({ color: '#c79352', roughness: 0.7 });
  for (let i = 1; i < routeCount(); i++) {
    const { from, to, half } = routeInfo(i);
    const count = Math.round((to - from) / 2);
    const planks = new THREE.InstancedMesh(new THREE.BoxGeometry(2.1, 0.5, half * 2 + 1), wood, count);
    const m = new THREE.Matrix4();
    for (let k = 0; k < count; k++) {
      const p = pointAt(from + 0.5 + (k / count) * (to - from - 1), i);
      m.makeRotationFromEuler(new THREE.Euler(0, Math.atan2(-p.tz, p.tx), Math.atan(p.slope), 'YXZ')).setPosition(p.x, p.y - 0.24, p.z);
      planks.setMatrixAt(k, m);
    }
    planks.castShadow = planks.receiveShadow = true;
    planks.frustumCulled = false;
    scene.add(planks);
  }
}

export function buildRoad(): void {
  buildGround();
  buildShortcuts();
  sweep([[-HALF, 0.01, 0], [HALF, 0.01, 1]], 26, new THREE.MeshStandardMaterial({ map: asphalt(), roughness: 0.86 }));
  const stripes = new THREE.MeshStandardMaterial({ map: curbStripes(), roughness: 0.6, side: THREE.DoubleSide });
  for (const s of [-1, 1]) sweep([[s * HALF, 0.01, 0], [s * (HALF + 0.3), 0.12, 0.2], [s * (HALF + CURB_WIDTH), 0.14, 0.9], [s * (HALF + CURB_WIDTH + 0.1), -0.05, 1]], 7, stripes);
  buildRails();
  buildStartLine();
}
