import * as THREE from 'three';
import { sound } from '../audio/sounds';
import { smooth } from '../maps/rings';
import { celebrate, updateParty } from '../town/party';

// A new statue is shown: the cloth is pulled off the way the finger went, or a gust takes it, and the car jumps up on its plinth.
const LIFTS = 0.18; // seconds until it leaves the car
const GONE = 0.85;
const LONG = 1.9;

/** `cloth` and `statue` stand in the same group; `aside` is where the cloth goes, -1 left to 1 right; `at` is the top of the plinth in the hall. */
export interface Scene { cloth: THREE.Object3D; statue: THREE.Object3D; aside: number; turn: number; at: THREE.Vector3 }
let scene: Scene | null = null;
let time = 0;
let done: () => void = () => undefined;
export const isUnveiling = (): boolean => scene !== null;
/** How glad everybody is about it, 0 to 1. */
export const joy = (): number => (scene ? smooth((time - LIFTS) / 0.3) : 0);

export function unveil(what: Scene, onDone: () => void): void {
  [scene, time, done] = [what, 0, onDone];
  what.statue.visible = false;
  sound('swap');
}

/** Everything is where it ends. */
export function endUnveiling(): void {
  if (!scene) return;
  const { cloth, statue } = scene;
  statue.visible = true;
  statue.scale.setScalar(1);
  cloth.visible = false;
  scene = null;
  done();
}

export function updateUnveiling(dt: number): void {
  updateParty(dt);
  if (!scene) return;
  const before = time;
  time += dt;
  const { cloth, statue, aside, turn, at } = scene;
  const crossed = (moment: number): boolean => before < moment && time >= moment;
  const k = smooth((time - LIFTS * 0.4) / (GONE - LIFTS * 0.4));
  // Away over the player's shoulder, in the axes of the plinth.
  const [ahead, side] = [3.2 * k * k, -aside * 7.5 * k];
  cloth.position.set(ahead * Math.cos(turn) - side * Math.sin(turn), cloth.userData.home + Math.sin(k * Math.PI * 0.62) * 4.6, ahead * Math.sin(turn) + side * Math.cos(turn));
  cloth.scale.set(1 - 0.35 * k, 1 - 0.5 * k, 1 - 0.35 * k);
  cloth.rotation.set(-aside * 1.5 * k, 0, 0.7 * k);
  if (crossed(GONE)) cloth.visible = false;
  // Nothing sticks out of a cloth: what stands under it shows itself when it is lifted.
  statue.visible = k > 0.08;
  statue.scale.setScalar(0.72 + 0.28 * smooth(k * 1.7) + 0.09 * Math.sin(Math.min(1, k * 1.2) * Math.PI));
  if (crossed(LIFTS + 0.12)) {
    celebrate(null, at.x, at.y + 0.6, at.z);
    sound('win');
  }
  if (time >= LONG) endUnveiling();
}
