import * as THREE from 'three';
import { glowTexture } from '../textures';
import { add } from '../world';
import { concrete, daylight, hazard, timber, wall } from './surfaces';

// The shop around the track. One metre here is two centimetres of a real room.
export const FLOOR = -44;
const HALL = { x: 430, z: 330, top: 190 };

function slab(w: number, h: number, map: THREE.Texture, u: number, v: number): THREE.Mesh {
  map.repeat.set(u, v);
  const mesh = add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map })));
  mesh.receiveShadow = true;
  return mesh;
}

/** Boxes of one material in one draw call: [x, y, z, width, height, depth]. */
export function boxes(material: THREE.Material, list: readonly (readonly [number, number, number, number, number, number])[], shadow = true): THREE.InstancedMesh {
  const mesh = add(new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), material, list.length));
  list.forEach(([x, y, z, w, h, d], i) => mesh.setMatrixAt(i, new THREE.Matrix4().makeScale(w, h, d).setPosition(x, y, z)));
  mesh.castShadow = shadow;
  mesh.receiveShadow = true;
  return mesh;
}

const paint = (color: string, roughness = 0.6): THREE.MeshStandardMaterial => new THREE.MeshStandardMaterial({ color, roughness });

/** A bright opening with a frame and bars. `turn` rotates it from the far wall to the others. */
function opening(turn: number, along: number, y: number, w: number, h: number, bars: number): void {
  const group = add(new THREE.Group());
  const view = daylight();
  view.repeat.set(w / 260, 1);
  const light = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: view, fog: false }));
  light.position.z = 0.6;
  group.add(light);
  const frame = paint('#6c4326', 0.7);
  const bar = (x: number, up: number, bw: number, bh: number): void => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 5), frame);
    m.position.set(x, up, 2);
    group.add(m);
  };
  for (const s of [-1, 1]) {
    bar((s * (w + 5)) / 2, 0, 7, h + 12);
    bar(0, (s * (h + 5)) / 2, w + 12, 7);
  }
  for (let i = 1; i < bars; i++) bar(-w / 2 + (w * i) / bars, 0, 3, h);
  if (bars > 2) bar(0, h * 0.12, w, 3);
  const reach = turn % 2 ? HALL.x : HALL.z;
  const a = (turn * Math.PI) / 2;
  group.rotation.y = a;
  group.position.set(-Math.sin(a) * reach + Math.cos(a) * along, y, -Math.cos(a) * reach - Math.sin(a) * along);
}

function buildWalls(): void {
  const height = HALL.top - FLOOR;
  for (let turn = 0; turn < 4; turn++) {
    const [w, reach] = turn % 2 ? [HALL.z * 2, HALL.x] : [HALL.x * 2, HALL.z];
    const a = (turn * Math.PI) / 2;
    const mesh = slab(w, height, wall(), Math.round(w / height), 1);
    mesh.rotation.y = a;
    mesh.position.set(-Math.sin(a) * reach, FLOOR + height / 2, -Math.cos(a) * reach);
  }
  const roof = add(new THREE.Mesh(new THREE.PlaneGeometry(HALL.x * 2, HALL.z * 2).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#7a5436' })));
  roof.position.y = HALL.top;
}

/** Big gate at the far end, windows on the left and behind. */
function buildOpenings(): void {
  opening(0, 175, 48, 220, 184, 0);
  for (const z of [-190, -40, 110]) opening(1, -z, 78, 96, 92, 4);
  for (const x of [-240, 0, 240]) opening(2, x, 86, 110, 80, 4);
  // Half-open roller gate.
  boxes(paint('#b9b2a8', 0.55), Array.from({ length: 6 }, (_, i) => [175, 134 - i * 11, -HALL.z + 6, 222, 9.5, 4] as const));
}

function buildFrame(): void {
  const wood = timber(1, 4);
  const beams: [number, number, number, number, number, number][] = [];
  for (let x = -360; x <= 360; x += 120) beams.push([x, HALL.top - 12, 0, 11, 17, HALL.z * 2]);
  for (const z of [-220, 0, 220]) beams.push([0, HALL.top - 26, z, HALL.x * 2, 11, 9]);
  boxes(wood, beams, false);
  const height = HALL.top - FLOOR;
  boxes(paint('#e09a1a'), [[-292, FLOOR + height / 2, -226, 17, height, 17], [292, FLOOR + height / 2, -226, 17, height, 17]]);
  boxes(paint('#2f5fa8'), [[318, FLOOR + height / 2, 226, 17, height, 17], [-318, FLOOR + height / 2, 226, 17, height, 17]]);
}

function buildFloor(): void {
  const floor = slab(HALL.x * 2, HALL.z * 2, concrete(), 9, 7);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = FLOOR;
  const tape = hazard();
  for (const [x, z, w, turned] of [[0, -248, 520, 0], [0, 232, 640, 0], [-318, 0, 420, 1], [330, 0, 420, 1]] as const) {
    const map = tape.clone();
    map.repeat.set(w / 42, 1);
    const strip = add(new THREE.Mesh(new THREE.PlaneGeometry(w, 9).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map, polygonOffset: true, polygonOffsetFactor: -2 })));
    strip.position.set(x, FLOOR + 0.2, z);
    strip.rotation.y = (turned * Math.PI) / 2;
    strip.receiveShadow = true;
  }
}

/** Warm light around a bulb. */
export function halo(x: number, y: number, z: number, size: number, color = '#ffc877', opacity = 0.7): THREE.Sprite {
  const glow = add(new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color, opacity, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })));
  glow.scale.setScalar(size);
  glow.position.set(x, y, z);
  return glow;
}

export function buildRoom(): void {
  buildFloor();
  buildWalls();
  buildOpenings();
  buildFrame();
}
