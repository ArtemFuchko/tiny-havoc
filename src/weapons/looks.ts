import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { ShotKind } from './projectiles';

// What flying things look like. Everything points to +x.
const glow = (color: string, power = 1.4): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: power, roughness: 0.4 });
const solid = (color: string): THREE.MeshStandardMaterial => new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.2 });
const flat = (g: THREE.BufferGeometry): THREE.BufferGeometry => (g.index ? g.toNonIndexed() : g);
const join = (...parts: THREE.BufferGeometry[]): THREE.BufferGeometry => mergeGeometries(parts.map(flat));

function heart(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, -0.9);
  s.bezierCurveTo(-1.5, 0.1, -0.95, 1.15, 0, 0.45);
  s.bezierCurveTo(0.95, 1.15, 1.5, 0.1, 0, -0.9);
  return new THREE.ExtrudeGeometry(s, { depth: 0.4, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 2, curveSegments: 8 }).translate(0, 0, -0.2).rotateY(Math.PI / 2);
}

function rocket(): THREE.BufferGeometry {
  return join(
    new THREE.CylinderGeometry(0.26, 0.26, 1.3, 12),
    new THREE.ConeGeometry(0.26, 0.6, 12).translate(0, 0.95, 0),
    ...[0, 1].map((i) => new THREE.BoxGeometry(0.95, 0.4, 0.07).translate(0, -0.5, 0).rotateY((i * Math.PI) / 2)),
  ).rotateZ(-Math.PI / 2);
}

function mine(): THREE.BufferGeometry {
  // The same spiked iron ball that hangs on the Tank's crane.
  const spikes = [-0.55, 0.15, 0.85].flatMap((tilt, row) => Array.from({ length: 6 }, (_, i) =>
    new THREE.ConeGeometry(0.13, 0.42, 6).translate(0, 0.76, 0).rotateZ(Math.PI / 2 - tilt).rotateY(((i + (row % 2) / 2) * Math.PI) / 3)));
  return join(new THREE.IcosahedronGeometry(0.6, 2), new THREE.ConeGeometry(0.13, 0.42, 6).translate(0, 0.76, 0), ...spikes);
}

const spike = (z: number): THREE.BufferGeometry => new THREE.ConeGeometry(0.2, 1.7, 7).rotateZ(-Math.PI / 2).translate(0, 0, z);

const LOOKS: Record<ShotKind, () => [THREE.BufferGeometry, THREE.Material]> = {
  plasma: () => [new THREE.SphereGeometry(0.34, 12, 8).scale(3, 1, 1), glow('#35e0ff', 1.8)],
  spikes: () => [join(spike(-0.7), spike(0), spike(0.7)), solid('#e8e6ee')],
  tyre: () => [join(new THREE.TorusGeometry(0.62, 0.3, 8, 18), new THREE.CylinderGeometry(0.3, 0.3, 0.3, 8).rotateX(Math.PI / 2)), glow('#ff5a14', 0.55)],
  heart: () => [heart().scale(0.75, 0.75, 0.75), glow('#ff3f93', 0.7)],
  ball: () => [new THREE.IcosahedronGeometry(0.62, 2), solid('#33323c')],
  rocket: () => [rocket(), solid('#f1ece0')],
  mine: () => [mine().scale(0.98, 0.98, 0.98).translate(0, 0.42, 0), solid('#56444a')],
  harpoon: () => [join(new THREE.ConeGeometry(0.32, 0.8, 6).rotateZ(-Math.PI / 2).translate(0.7, 0, 0), new THREE.CylinderGeometry(0.09, 0.09, 1.6, 8).rotateZ(Math.PI / 2)), solid('#d9d7e4')],
  swap: () => [new THREE.IcosahedronGeometry(0.75, 1), glow('#b14bff', 1.5)],
};

const ready = new Map<ShotKind, [THREE.BufferGeometry, THREE.Material]>();

export function createShotMesh(kind: ShotKind): THREE.Mesh {
  const look = ready.get(kind) ?? LOOKS[kind]();
  ready.set(kind, look);
  const mesh = new THREE.Mesh(...look);
  mesh.castShadow = true;
  if (kind === 'mine') mesh.add(new THREE.Mesh(EYE, glow('#ff2a1c', 2.2)), new THREE.Mesh(RING, new THREE.MeshBasicMaterial({ color: '#ff3a24', transparent: true, depthWrite: false })));
  return mesh;
}

const EYE = new THREE.SphereGeometry(0.24, 10, 8).translate(0, 1.14, 0);
const RING = new THREE.RingGeometry(1.15, 1.45, 28).rotateX(-Math.PI / 2).translate(0, 0.05, 0);
/** A red light on the mine and a ring that runs out over the road, once it lies there. */
export function blink(mine: THREE.Mesh, age: number, lies: boolean): void {
  const [eye, ring] = mine.children as [THREE.Mesh, THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>];
  const beat = (age * 1.7) % 1;
  eye.visible = !lies || beat < 0.55;
  ring.visible = lies;
  ring.scale.setScalar(0.7 + beat * 1.1);
  ring.material.opacity = 0.85 * (1 - beat);
}

const bombParts = (): [THREE.BufferGeometry, THREE.Material][] => [
  [join(new THREE.SphereGeometry(1, 16, 12).scale(1, 1.5, 1), new THREE.CylinderGeometry(0.5, 0.85, 1.3, 14).translate(0, 1.5, 0)), solid('#5d6b34')],
  [join(...[0, 1].map((i) => new THREE.BoxGeometry(2.3, 1, 0.14).translate(0, 2.1, 0).rotateY((i * Math.PI) / 2))), solid('#c9bf9a')],
  [new THREE.CylinderGeometry(1.03, 1.03, 0.34, 16).translate(0, 0.1, 0), glow('#ff5a14', 0.7)],
];
let bombLook: ReturnType<typeof bombParts> | null = null;
/** A fat toy bomb, its nose looks down. */
export function createBomb(): THREE.Group {
  const bomb = new THREE.Group();
  bomb.add(...(bombLook ??= bombParts()).map(([shape, paint]) => new THREE.Mesh(shape, paint)));
  return bomb;
}

const CABLE = new THREE.CylinderGeometry(0.06, 0.06, 1, 6).rotateX(Math.PI / 2).translate(0, 0, 0.5);
const cableMaterial = new THREE.MeshStandardMaterial({ color: '#3a3843' });

/** Harpoon cable; stretch it between two points with `aimCable`. */
export const createCable = (): THREE.Mesh => new THREE.Mesh(CABLE, cableMaterial);

export function aimCable(cable: THREE.Mesh, from: { x: number; y: number; z: number }, to: { x: number; y: number; z: number }): void {
  cable.position.set(from.x, from.y, from.z);
  cable.lookAt(to.x, to.y, to.z);
  cable.scale.z = Math.max(0.01, Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z));
}
