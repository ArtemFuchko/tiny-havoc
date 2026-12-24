import * as THREE from 'three';
import { scene } from '../core/renderer';
import { asphalt, checkers, curbStripes, grass } from './textures';
import { CURB_WIDTH, RAIL, TRACK_LENGTH, TRACK_WIDTH, pointAt } from './track';

const HALF = TRACK_WIDTH / 2;
/** Point of a cross-section: sideways offset, height, texture coordinate. */
type Rib = readonly [offset: number, height: number, u: number];

/** Sweeps a cross-section along the whole track. */
function sweep(ribs: readonly Rib[], tile: number, material: THREE.Material, shadow = false): void {
  const steps = 700;
  const n = ribs.length;
  const repeats = Math.round(TRACK_LENGTH / tile);
  const position: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const p = pointAt((i / steps) * TRACK_LENGTH);
    ribs.forEach(([offset, height, u], k) => {
      position.push(p.x - p.tz * offset, height, p.z + p.tx * offset);
      uv.push(u, (i / steps) * repeats);
      if (i === steps || k === n - 1) return;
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
      sweep([at(0.06, -0.2), at(-0.08, -0.11), at(0.02, 0), at(-0.08, 0.11), at(0.06, 0.2)], 10, steel, true);
    }
  }
  const count = Math.round(TRACK_LENGTH / 5);
  const posts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.26, 1.45, 0.26), new THREE.MeshStandardMaterial({ color: '#5d5450', roughness: 0.8 }), count * 2);
  const m = new THREE.Matrix4();
  for (let i = 0; i < count; i++) {
    const p = pointAt((i / count) * TRACK_LENGTH);
    [-1, 1].forEach((side, k) => {
      const offset = side * (RAIL + 0.2);
      m.makeRotationY(Math.atan2(-p.tz, p.tx)).setPosition(p.x - p.tz * offset, 0.68, p.z + p.tx * offset);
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
  line.position.set(start.x, 0.03, start.z);
  line.rotation.y = Math.atan2(-start.tz, start.tx);
  line.receiveShadow = true;
  scene.add(line);
}

export function buildRoad(): void {
  buildGround();
  sweep([[-HALF, 0.01, 0], [HALF, 0.01, 1]], 26, new THREE.MeshStandardMaterial({ map: asphalt(), roughness: 0.86 }));
  const stripes = new THREE.MeshStandardMaterial({ map: curbStripes(), roughness: 0.6, side: THREE.DoubleSide });
  for (const s of [-1, 1]) sweep([[s * HALF, 0.01, 0], [s * (HALF + 0.3), 0.12, 0.2], [s * (HALF + CURB_WIDTH), 0.14, 0.9], [s * (HALF + CURB_WIDTH + 0.1), -0.05, 1]], 7, stripes);
  buildRails();
  buildStartLine();
}
