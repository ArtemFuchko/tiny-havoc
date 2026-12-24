import * as THREE from 'three';
import { scene } from '../core/renderer';
import { TRACK_LENGTH, TRACK_WIDTH, distanceToTrack, pointAt } from './track';

// Everything you see around the cars: road, barriers, trees, rocks.
const mat = (color: string, roughness = 0.72): THREE.MeshStandardMaterial => new THREE.MeshStandardMaterial({ color, roughness });
const angleOf = (t: { tx: number; tz: number }): number => Math.atan2(-t.tz, t.tx);

function ribbon(width: number, y: number, material: THREE.Material): void {
  const steps = 900;
  const vertices: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const p = pointAt((i / steps) * TRACK_LENGTH);
    const nx = (-p.tz * width) / 2;
    const nz = (p.tx * width) / 2;
    vertices.push(p.x + nx, y, p.z + nz, p.x - nx, y, p.z - nz);
    const a = i * 2;
    if (i < steps) index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.receiveShadow = true;
  scene.add(mesh);
}

/** Many copies of one shape in a single draw call. */
function scatter(geometry: THREE.BufferGeometry, material: THREE.Material, places: THREE.Matrix4[], castShadow = true): void {
  const mesh = new THREE.InstancedMesh(geometry, material, places.length);
  places.forEach((m, i) => mesh.setMatrixAt(i, m));
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  scene.add(mesh);
}

const UP = new THREE.Vector3(0, 1, 0);
const place = (x: number, y: number, z: number, angle = 0, sx = 1, sy = sx, sz = sx): THREE.Matrix4 =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(UP, angle), new THREE.Vector3(sx, sy, sz));

function buildRoad(): void {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(700, 600), mat('#71865a'));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.3;
  ground.receiveShadow = true;
  scene.add(ground);
  ribbon(TRACK_WIDTH + 7, -0.12, mat('#9a8b68'));
  ribbon(TRACK_WIDTH + 3, 0.01, mat('#d2c8a9'));

  const dashes: THREE.Matrix4[] = [];
  const dashCount = Math.round(TRACK_LENGTH / 2.5);
  for (let i = 0; i < dashCount; i++) {
    const p = pointAt((i / dashCount) * TRACK_LENGTH);
    dashes.push(place(p.x, 0.045, p.z, angleOf(p)));
  }
  scatter(new THREE.BoxGeometry(1.1, 0.035, 0.16), mat('#f4e7c2'), dashes, false);
}

function buildStartLine(): void {
  const tile = TRACK_WIDTH / 12;
  const start = pointAt(0);
  const light: THREE.Matrix4[] = [];
  const dark: THREE.Matrix4[] = [];
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 12; col++) {
      const side = (col - 5.5) * tile;
      const m = place(start.x - start.tx * row * 0.85 - start.tz * side, 0.05, start.z - start.tz * row * 0.85 + start.tx * side, angleOf(start));
      ((row + col) % 2 ? dark : light).push(m);
    }
  }
  const geometry = new THREE.BoxGeometry(0.85, 0.06, tile);
  scatter(geometry, mat('#f7f3e7'), light, false);
  scatter(geometry, mat('#242a29'), dark, false);
}

function buildBarrier(side: 1 | -1): void {
  const blocks: THREE.Matrix4[] = [];
  const count = Math.round(TRACK_LENGTH / 1.7);
  for (let i = 0; i < count; i++) {
    const p = pointAt((i / count) * TRACK_LENGTH);
    blocks.push(place(p.x - p.tz * side * 9.5, 0.48, p.z + p.tx * side * 9.5, angleOf(p)));
  }
  scatter(new THREE.BoxGeometry(2.8, 0.85, 0.65), mat(side === 1 ? '#e7e2d4' : '#c94d3b'), blocks);
}

function buildScenery(): void {
  const trunks: THREE.Matrix4[] = [];
  const crowns: THREE.Matrix4[][] = [[], [], []];
  const rocks: THREE.Matrix4[] = [];
  // Golden-angle spiral, stretched to the oval: even cover without random numbers.
  for (let i = 0; i < 420; i++) {
    const a = i * 2.39996;
    const r = Math.sqrt(i / 420);
    const x = Math.cos(a) * r * 185;
    const z = Math.sin(a) * r * 100;
    const gap = distanceToTrack(x, z);
    if (gap < 15 || (gap > 48 && i % 2)) continue;
    if (i % 5 < 2) {
      const s = 1.3 + (i % 3) * 0.8;
      rocks.push(place(x, s * 0.55 - 0.3, z, a, s, s * 0.7, s));
      continue;
    }
    const s = 0.7 + (i % 4) * 0.12;
    trunks.push(place(x, s - 0.3, z, 0, s));
    crowns.forEach((list, k) => {
      const w = (1 - k * 0.133) * s;
      list.push(place(x, (3 + k * 1.25) * s - 0.3, z, a, w, s, w));
    });
  }
  scatter(new THREE.CylinderGeometry(0.28, 0.42, 2.1, 7), mat('#6a4930'), trunks);
  const cone = new THREE.ConeGeometry(2.1, 3.2, 7);
  crowns.forEach((list, k) => scatter(cone, mat(k === 1 ? '#486b48' : '#567b50'), list));
  scatter(new THREE.DodecahedronGeometry(1, 0), mat('#887f6c'), rocks);
}

export function buildCircuit(): void {
  buildRoad();
  buildStartLine();
  buildBarrier(1);
  buildBarrier(-1);
  buildScenery();
}
