import * as THREE from 'three';
import { sound } from '../audio/sounds';
import { smooth } from '../maps/rings';
import { celebrate, updateParty } from '../town/party';

// A new statue is shown: the player's own car drives in, takes the cloth by a corner and pulls it off.
const ARRIVES = 1.0; // seconds until it stands
const PULLS = 1.35;
const GONE = 2.1; // the cloth is off
const LEAVES = 3.3; // the car drives back out
const LONG = 4.1;
const COMES_FROM = new THREE.Vector3(17, 0, 9.5);

/** Places are those of the room; `at` is where the statue stands. */
export interface Scene { cloth: THREE.Object3D; statue: THREE.Object3D; guest: THREE.Object3D | null; stop: { x: number; y: number; z: number; turn: number }; at: THREE.Vector3 }
let scene: Scene | null = null;
let time = 0;
let home = new THREE.Vector3();
let done: () => void = () => undefined;
export const isUnveiling = (): boolean => scene !== null;

export function unveil(what: Scene, onDone: () => void): void {
  [scene, time, done] = [what, 0, onDone];
  home = what.cloth.position.clone();
  sound('turbo');
}

/** Everything is where it ends. */
export function endUnveiling(): void {
  if (!scene) return;
  const { cloth, guest, statue } = scene;
  if (guest) guest.visible = false;
  statue.visible = true;
  statue.scale.setScalar(1);
  cloth.visible = false;
  cloth.position.copy(home);
  cloth.scale.setScalar(1);
  cloth.rotation.z = 0;
  scene = null;
  done();
}

export function updateUnveiling(dt: number): void {
  updateParty(dt);
  if (!scene) return;
  const before = time;
  time += dt;
  const { cloth, guest, statue, stop, at } = scene;
  const crossed = (moment: number): boolean => before < moment && time >= moment;
  if (guest) {
    const t = time < LEAVES ? 1 - (1 - Math.min(1, time / ARRIVES)) ** 2.4 : 1 - Math.min(1, (time - LEAVES) / (LONG - LEAVES)) ** 2;
    const tug = Math.sin(Math.min(1, Math.max(0, (time - PULLS + 0.25) / 0.7)) * Math.PI) * 0.9;
    const back = (stop.turn * Math.PI) / 180;
    guest.position.set(COMES_FROM.x + (stop.x - COMES_FROM.x) * t - Math.cos(back) * tug, stop.y, COMES_FROM.z + (stop.z - COMES_FROM.z) * t + Math.sin(back) * tug);
    guest.rotation.y = back;
  }
  if (crossed(ARRIVES * 0.75)) sound('bounce');
  if (crossed(PULLS)) sound('swap');
  const k = smooth((time - PULLS) / (GONE - PULLS));
  cloth.position.set(home.x + (stop.x + 1.5 - home.x) * k, home.y + Math.sin(k * Math.PI) * 2.6 - home.y * k, home.z + (stop.z + 1.8 - home.z) * k);
  cloth.scale.set(1 - 0.45 * k, Math.max(0.05, 1 - 0.95 * k * k), 1 - 0.3 * k);
  cloth.rotation.z = -0.5 * Math.sin(k * Math.PI);
  if (crossed(GONE)) cloth.visible = false;
  // Nothing sticks out of a cloth: what stands under it shows itself when it is lifted.
  statue.visible = k > 0.08;
  statue.scale.setScalar(0.72 + 0.28 * smooth(k * 1.7) + 0.05 * Math.sin(Math.min(1, k) * Math.PI));
  if (crossed(PULLS + 0.35)) {
    celebrate(null, at.x, at.y + 0.6, at.z);
    sound('win');
  }
  if (time >= LONG) endUnveiling();
}
