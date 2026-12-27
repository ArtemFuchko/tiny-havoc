import * as THREE from 'three';
import type { Racer } from '../core/types';
import { sound } from '../audio/sounds';
import { trail } from '../core/fx';
import { reflections } from '../core/renderer';
import { edgesAt } from '../maps/curls';
import { headingAt, pointAt } from '../maps/track';
import { part } from './figure';

// Golden footprints across the start, one step after the other, and away over the barrier: this car is on the right track, but somebody golden waits in another mode.
const STEP = 3.1; // metres
const FEET = 0.95; // metres aside from the middle of the walk
const AHEAD = 4.4; // metres in front of the player, between two rows of the grid
const BEHIND_LINE = 4.5; // metres, for the first row: not on the squares of the start line
const TIME = 2.5; // seconds for the whole walk
const SIZE = 1.75;
// Full gold also on white snow and in bright light, with an ink line around it like everything in the game.
const gold = new THREE.MeshStandardMaterial({ color: '#ffc414', emissive: '#ff9a00', emissiveIntensity: 0.45, metalness: 0.35, roughness: 0.25, envMap: reflections });
const ink = new THREE.MeshBasicMaterial({ color: '#6b2f04' });
gold.userData.shared = ink.userData.shared = true;
const INK = 1.22;
const BEYOND = 5; // metres behind the barrier

let walk: THREE.Group | null = null;
let spots: THREE.Vector3[] = [];
let steps = 0;
let time = 0;

/** Prints with their ink line: two meshes, the second one is the line. */
export function goldenPrints(copies: number): THREE.Group {
  const group = part('penguin_print', copies);
  const [foot] = group.children as THREE.InstancedMesh[];
  if (!foot) return group;
  foot.material = gold;
  const line = new THREE.InstancedMesh(foot.geometry, ink, copies);
  line.userData.shared = true;
  const own = new THREE.Matrix4();
  for (let i = 0; i < copies; i++) {
    foot.getMatrixAt(i, own);
    line.setMatrixAt(i, own.multiply(new THREE.Matrix4().makeScale(INK, 0.4, INK)));
  }
  group.add(line);
  return group;
}

export function layPrints(player: Racer): THREE.Group {
  const metres = player.progress > -9 ? BEHIND_LINE : player.progress + AHEAD;
  const p = pointAt(metres);
  const [low, high] = edgesAt(metres);
  const from = low - 1;
  steps = Math.ceil((high + BEYOND - from) / STEP);
  time = 0;
  walk = goldenPrints(steps);
  spots = [];
  const place = new THREE.Object3D();
  place.rotation.order = 'YXZ';
  for (let i = 0; i < steps; i++) {
    const offset = from + i * STEP;
    const side = (i % 2 ? 1 : -1) * FEET + Math.sin(i * 0.8) * 0.3; // he waddles a little
    // Over the barrier he jumps, there he leaves nothing.
    const gone = offset > high - 0.6 && offset < high + 1.6;
    place.position.set(p.x + p.tx * side - p.tz * offset, p.y + p.bank * offset + 0.035, p.z + p.tz * side + p.tx * offset);
    place.rotation.set(0, headingAt(metres) - Math.PI / 2 - (i % 2 ? 0.2 : -0.2), 0);
    place.scale.setScalar(gone ? 0 : SIZE);
    place.updateMatrix();
    if (!gone) spots.push(place.position.clone());
    const feet = walk.children as THREE.InstancedMesh[];
    feet[0]?.setMatrixAt(i, place.matrix);
    place.position.y -= 0.02;
    place.scale.set(place.scale.x * INK, place.scale.y * 0.4, place.scale.z * INK);
    place.updateMatrix();
    feet[1]?.setMatrixAt(i, place.matrix);
  }
  for (const mesh of walk.children) if (mesh instanceof THREE.InstancedMesh) {
    mesh.castShadow = false;
    mesh.count = 0;
    mesh.frustumCulled = false;
  }
  return walk;
}

export function updatePrints(dt: number): void {
  if (!walk) return;
  if (time === 0) sound('squeak');
  time += dt;
  // They glitter, the newest one most of all.
  const there = Math.min(spots.length, Math.round((time / TIME) * spots.length));
  for (const spot of [time < TIME ? spots[there - 1] : undefined, Math.random() < dt * 30 ? spots[Math.floor(Math.random() * there)] : undefined]) {
    if (spot) trail({ x: spot.x + Math.random() - 0.5, y: spot.y + 0.2 + Math.random() * 0.5, z: spot.z + Math.random() - 0.5 }, '#ffe27a', 1.1);
  }
  if (time > TIME + 0.2) return;
  for (const mesh of walk.children) if (mesh instanceof THREE.InstancedMesh) mesh.count = Math.min(steps, Math.round((time / TIME) * steps));
}
export const forgetPrints = (): void => void (walk = null);
