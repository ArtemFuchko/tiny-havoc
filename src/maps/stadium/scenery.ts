import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { seeded } from '../textures';
import { RAIL, TRACK_LENGTH, distanceToTrack, pointAt } from '../track';
import { add } from '../world';

let random = seeded(41);
const between = (a: number, b: number): number => a + random() * (b - a);

/** Pushes shared corners around so a shape looks hand-carved, without opening gaps. */
function carve(geometry: THREE.BufferGeometry, amount: number): THREE.BufferGeometry {
  const flat = geometry.index ? geometry.toNonIndexed() : geometry;
  const p = flat.getAttribute('position') as THREE.BufferAttribute;
  const moved = new Map<string, readonly [number, number, number]>();
  for (let i = 0; i < p.count; i++) {
    const key = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => v.toFixed(2)).join();
    const shift = moved.get(key) ?? [between(-amount, amount), between(-amount, amount), between(-amount, amount)];
    moved.set(key, shift);
    p.setXYZ(i, p.getX(i) + shift[0], p.getY(i) + shift[1], p.getZ(i) + shift[2]);
  }
  flat.computeVertexNormals();
  return flat;
}

function tint(geometry: THREE.BufferGeometry, low: string, high: string): THREE.BufferGeometry {
  const p = geometry.getAttribute('position') as THREE.BufferAttribute;
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox as THREE.Box3;
  const a = new THREE.Color(low);
  const b = new THREE.Color(high);
  const colors: number[] = [];
  for (let i = 0; i < p.count; i++) colors.push(...a.clone().lerp(b, (p.getY(i) - min.y) / (max.y - min.y)).toArray());
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  return geometry;
}

/** Toy pine: a trunk and four puffy, slightly crooked tiers. */
function treeShape(): THREE.BufferGeometry {
  const tiers = [[2.9, 3.6, 1.5], [2.5, 5.2, 1.5], [1.9, 6.8, 1.4], [1.15, 8.3, 1.35]] as const;
  const parts = tiers.map(([r, y, h], i) => tint(carve(new THREE.IcosahedronGeometry(1, 1).scale(r, h, r), 0.16), i ? '#3f7f3c' : '#356d38', i > 1 ? '#a8c653' : '#8ab548').translate(between(-0.2, 0.2), y, between(-0.2, 0.2)));
  const trunk = tint(new THREE.CylinderGeometry(0.35, 0.6, 3.4, 7).toNonIndexed(), '#4b3021', '#7c5434').translate(0, 1.7, 0);
  return mergeGeometries([trunk, ...parts]);
}

function cliffShape(): THREE.BufferGeometry {
  return tint(carve(new THREE.CylinderGeometry(0.78, 1, 1, 6, 3), 0.1), '#8a6f58', '#d8c3a2').translate(0, 0.5, 0);
}

const boulderShape = (): THREE.BufferGeometry => tint(carve(new THREE.IcosahedronGeometry(1, 1).scale(1, 0.75, 1), 0.12), '#7d6c5e', '#cdbca2');
const bushShape = (): THREE.BufferGeometry => tint(carve(new THREE.IcosahedronGeometry(1, 1).scale(1.2, 0.8, 1.2), 0.14), '#2f6636', '#7fae3f');

type Kind = 'tree' | 'cliff' | 'boulder' | 'bush';
const SHAPES: Record<Kind, () => THREE.BufferGeometry> = { tree: treeShape, cliff: cliffShape, boulder: boulderShape, bush: bushShape };

/** Groups neighbours together, so areas outside the view are skipped by the renderer. */
function splitByArea(list: readonly THREE.Matrix4[]): THREE.Matrix4[][] {
  const areas = new Map<string, THREE.Matrix4[]>();
  for (const m of list) {
    const key = `${Math.floor((m.elements[12] ?? 0) / 80)}:${Math.floor((m.elements[14] ?? 0) / 80)}`;
    areas.set(key, [...(areas.get(key) ?? []), m]);
  }
  return [...areas.values()];
}

export function buildScenery(): void {
  random = seeded(41); // the same forest every time
  const places: Record<Kind, THREE.Matrix4[]> = { tree: [], cliff: [], boulder: [], bush: [] };
  const up = new THREE.Vector3(0, 1, 0);
  const put = (kind: Kind, x: number, z: number, sx: number, sy = sx, margin = sx): void => {
    if (distanceToTrack(x, z) < RAIL + 1.5 + margin) return;
    places[kind].push(new THREE.Matrix4().compose(new THREE.Vector3(x, -0.1, z), new THREE.Quaternion().setFromAxisAngle(up, random() * 6.28), new THREE.Vector3(sx, sy, sx)));
  };
  for (let d = 0; d < TRACK_LENGTH; d += 7) {
    const p = pointAt(d);
    for (const side of [-1, 1]) {
      const at = (out: number, along = 0): [number, number] => [p.x - p.tz * side * out + p.tx * along, p.z + p.tx * side * out + p.tz * along];
      put('tree', ...at(between(24, 34), between(-3, 3)), between(0.85, 1.35), undefined, 2.6);
      if (random() < 0.75) put('tree', ...at(between(38, 75), between(-3, 3)), between(1.1, 1.7), undefined, 3);
      if (random() < 0.5) put('bush', ...at(between(20.5, 27), between(-3, 3)), between(0.7, 1.4));
      if (random() < 0.3) put('boulder', ...at(between(21, 32), between(-3, 3)), between(0.8, 2.1));
      if (random() < 0.2) {
        for (let k = 0; k < 4; k++) put('cliff', ...at(between(34, 46), between(-9, 9)), between(4, 7), between(8, 19), 6);
      }
    }
  }
  for (const kind of Object.keys(places) as Kind[]) {
    const shape = SHAPES[kind]();
    const material = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    for (const list of splitByArea(places[kind])) {
      const mesh = new THREE.InstancedMesh(shape, material, list.length);
      list.forEach((m, i) => mesh.setMatrixAt(i, m));
      mesh.castShadow = true;
      mesh.receiveShadow = kind !== 'bush';
      add(mesh);
    }
  }
}
