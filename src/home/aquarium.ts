import * as THREE from 'three';
import { damp } from '../core/math';
import { put, spot, type Props } from '../maps/kit';
import { add, within } from '../maps/world';
import { allFish, type FishId } from './repairs';
import { water } from './surfaces';

// Water, bubbles and fish. The tank itself comes from art/props/aquarium.
const [LONG, DEEP, HIGH] = [3.9, 1.5, 1.75];
const FLOOR = 1.5; // of the water over the floor
const EATING = 6; // seconds

interface Swimmer { id: FishId; body: THREE.Group; phase: number; pace: number; level: number }
let swimmers: Swimmer[] = [];
let props: Props | null = null;
let pond: THREE.Group | null = null;
let bubbles: THREE.InstancedMesh | null = null;
let crumbs: THREE.InstancedMesh | null = null;
let time = 0;
let eating = 0;

/** Every fish the player has bought swims here. */
export function fillTank(loaded: Props, x: number, z: number): void {
  props = loaded;
  swimmers = [];
  pond = add(new THREE.Group());
  pond.position.set(x + 0.95, FLOOR, z); // the middle of the bottom
  const paint = new THREE.MeshBasicMaterial({ map: water(), fog: false });
  const deep = new THREE.Mesh(new THREE.PlaneGeometry(LONG, HIGH).rotateY(Math.PI / 2), paint);
  deep.position.set(-DEEP / 2, HIGH / 2, 0);
  const side = new THREE.Mesh(new THREE.PlaneGeometry(DEEP, HIGH), paint);
  side.position.set(0, HIGH / 2, -LONG / 2);
  const tint = new THREE.MeshBasicMaterial({ color: '#7fe4ff', transparent: true, opacity: 0.16, depthWrite: false });
  const front = new THREE.Mesh(new THREE.BoxGeometry(DEEP, HIGH * 0.96, LONG), tint);
  front.position.y = HIGH * 0.48;
  front.renderOrder = 2;
  const white = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.22, depthWrite: false });
  for (const [at, wide] of [[1.1, 0.42], [0.62, 0.14]] as const) { // light on the glass
    const shape = new THREE.Shape([new THREE.Vector2(-wide / 2 - 0.3, 0.08), new THREE.Vector2(wide / 2 - 0.3, 0.08), new THREE.Vector2(wide / 2 + 0.3, HIGH - 0.1), new THREE.Vector2(-wide / 2 + 0.3, HIGH - 0.1)]);
    const shine = new THREE.Mesh(new THREE.ShapeGeometry(shape).rotateY(Math.PI / 2), white);
    shine.position.set(DEEP / 2 + 0.03, 0, at);
    shine.renderOrder = 3;
    pond.add(shine);
  }
  bubbles = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshBasicMaterial({ color: '#e8fbff', transparent: true, opacity: 0.75 }), 14);
  crumbs = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.03, 0.06), new THREE.MeshBasicMaterial({ color: '#ffb52e' }), 18);
  crumbs.visible = false;
  for (const mesh of [bubbles, crumbs]) mesh.frustumCulled = false;
  pond.add(deep, side, front, bubbles, crumbs);
  allFish().forEach(addFish);
}

export function addFish(id: FishId): void {
  if (!pond || !props || swimmers.some((s) => s.id === id)) return;
  const body = new THREE.Group();
  const loaded = props;
  within(body, () => void put(loaded, `fish_${id}`, [spot(0, 0, 0, 1.15)]));
  pond.add(body);
  const i = swimmers.length;
  swimmers.push({ id, body, phase: i * 2.1, pace: 0.42 + (i % 3) * 0.13, level: 0.55 + ((i * 0.37) % 1) * 0.85 });
}

export function feed(): void {
  eating = EATING;
  if (crumbs) crumbs.visible = true;
}

const [goal, matrix] = [new THREE.Vector3(), new THREE.Matrix4()];
export function swim(dt: number): void {
  if (!pond) return;
  time += dt;
  eating = Math.max(0, eating - dt);
  for (const s of swimmers) {
    s.phase += dt * s.pace * (eating ? 2.2 : 1);
    const wave = Math.sin(s.phase);
    goal.set(0.12 + Math.cos(s.phase) * 0.34, eating ? HIGH - 0.42 + Math.sin(s.phase * 5) * 0.06 : s.level + Math.sin(s.phase * 1.7) * 0.16, wave * (eating ? 0.7 : 1.42));
    s.body.position.lerp(goal, damp(3, dt));
    const turn = Math.atan2(-Math.cos(s.phase) * 1.42, -Math.sin(s.phase) * 0.34); // it looks where it swims
    s.body.rotation.set(0, turn + Math.sin(time * 9 + s.phase) * 0.14, eating ? 0.5 : Math.sin(s.phase * 1.7) * 0.1);
  }
  for (let i = 0; i < 14; i++) {
    const rise = (time * 0.42 + i / 14) % 1;
    const at = i % 2 ? -1.15 : 0.7;
    bubbles?.setMatrixAt(i, matrix.makeScale(1, 1, 1).scale(goal.setScalar(0.5 + ((i * 7) % 5) * 0.16)).setPosition(-0.1 + Math.sin(rise * 14 + i) * 0.05, 0.3 + rise * (HIGH - 0.36), at + Math.cos(rise * 11 + i) * 0.05));
  }
  if (bubbles) bubbles.instanceMatrix.needsUpdate = true;
  if (!crumbs?.visible) return;
  const sunk = 1 - eating / EATING;
  for (let i = 0; i < 18; i++) crumbs.setMatrixAt(i, matrix.makeRotationY(i).scale(goal.setScalar(sunk < 0.3 + (i % 9) * 0.075 ? 1 : 0)).setPosition(-0.3 + ((i * 5) % 7) * 0.12, HIGH - 0.1 - sunk * (0.35 + (i % 4) * 0.16), -0.85 + i * 0.1));
  crumbs.instanceMatrix.needsUpdate = true;
  crumbs.visible = eating > 0;
}
