import * as THREE from 'three';
import type { Racer } from '../core/types';
import { sound } from '../audio/sounds';
import { trail } from '../core/fx';
import { edgesAt } from '../maps/curls';
import { headingAt, pointAt } from '../maps/track';
import { BUILDS, type Animal } from './builds';
import { part } from './figure';
import { createStars, type Stars } from './stars';

// Golden footprints across the start, one step after the other, and away over the barrier: this car is on the right track, but somebody golden waits in another mode.
const STEP = 3.1; // metres
const FEET = 0.95; // metres aside from the middle of the walk
const AHEAD = 4.4; // metres in front of the player, between two rows of the grid
const BEHIND_LINE = 4.5; // metres, for the first row: not on the squares of the start line
const TIME = 2.5; // seconds for the whole walk
const SIZE = 1.95;
const BEYOND = 5; // metres behind the barrier

let walk: THREE.Group | null = null;
let stars: Stars | null = null;
let spots: THREE.Vector3[] = [];
let steps = 0;
let time = 0;
const molten = new Map<Animal, THREE.MeshBasicMaterial>();

/** Molten gold in a rim of snow, or golden paws in a puddle of oil. The gold shines by itself, also on white ground and in bright light. */
export function goldenPrints(animal: Animal, copies: number): THREE.Group {
  const { print } = BUILDS[animal];
  const [gold, rim] = [part(print.gold, copies), part(print.rim, copies)];
  for (const foot of gold.children as THREE.InstancedMesh[]) {
    const known = molten.get(animal) ?? new THREE.MeshBasicMaterial({ map: (foot.material as THREE.MeshStandardMaterial).map, toneMapped: false });
    known.userData.shared = true;
    molten.set(animal, known);
    foot.material = known;
  }
  const group = new THREE.Group();
  group.add(...gold.children, ...rim.children);
  return group;
}

export function layPrints(animal: Animal, player: Racer): THREE.Group {
  const metres = player.progress > -9 ? BEHIND_LINE : player.progress + AHEAD;
  const p = pointAt(metres);
  const [low, high] = edgesAt(metres);
  const from = low - 1;
  steps = Math.ceil((high + BEYOND - from) / STEP);
  time = 0;
  walk = goldenPrints(animal, steps);
  spots = [];
  const place = new THREE.Object3D();
  place.rotation.order = 'YXZ';
  const feet = (walk.children as THREE.InstancedMesh[]).map((mesh) => {
    const own = new THREE.Matrix4(); // how the numbers of its file become metres
    mesh.getMatrixAt(0, own);
    return { mesh, own };
  });
  for (let i = 0; i < steps; i++) {
    const offset = from + i * STEP;
    const side = (i % 2 ? 1 : -1) * FEET + Math.sin(i * 0.8) * 0.3; // he waddles a little
    // Over the barrier he jumps, there he leaves nothing.
    const gone = offset > high - 0.6 && offset < high + 1.6;
    place.position.set(p.x + p.tx * side - p.tz * offset, p.y + p.bank * offset + 0.02, p.z + p.tz * side + p.tx * offset);
    place.rotation.set(0, headingAt(metres) - Math.PI / 2 - (i % 2 ? 0.2 : -0.2), 0);
    place.scale.setScalar(gone ? 0 : SIZE);
    place.updateMatrix();
    if (!gone) spots.push(place.position.clone());
    for (const { mesh, own } of feet) mesh.setMatrixAt(i, place.matrix.clone().multiply(own));
  }
  for (const { mesh } of feet) {
    mesh.castShadow = false;
    mesh.count = 0;
    mesh.frustumCulled = false;
  }
  stars = createStars();
  walk.add(stars.root);
  return walk;
}

export function updatePrints(dt: number): void {
  if (!walk) return;
  if (time === 0) sound('squeak');
  time += dt;
  // They glitter, the newest one most of all.
  const there = Math.min(spots.length, Math.round((time / TIME) * spots.length));
  const newest = time < TIME ? spots[there - 1] : undefined;
  if (newest) trail({ x: newest.x + Math.random() - 0.5, y: newest.y + 0.2 + Math.random() * 0.5, z: newest.z + Math.random() - 0.5 }, '#ffe27a', 1.1);
  stars?.update(dt, spots.slice(0, there));
  if (time > TIME + 0.2) return;
  for (const mesh of walk.children) if (mesh instanceof THREE.InstancedMesh) mesh.count = Math.min(steps, Math.round((time / TIME) * steps));
}
export const forgetPrints = (): void => void ([walk, stars] = [null, null]);
