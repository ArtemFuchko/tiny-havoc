import * as THREE from 'three';
import { scene } from '../core/renderer';
import { clearRoofs } from './roofs';

/** Everything that belongs to the current map hangs here, so another map can take its place. */
export const world = new THREE.Group();
scene.add(world);
let home: THREE.Object3D = world;
/** Everything `work` adds goes into this group, so it can be taken away again on its own. */
export function within<T>(group: THREE.Object3D, work: () => T): T {
  const before = home;
  home = group;
  const made = work();
  home = before;
  return made;
}
let age = 0;

type Tick = (dt: number, time: number) => void;
let ticks: Tick[] = [];
let time = 0;
/** Registers something that moves on this map. */
export const onTick = (tick: Tick): void => void ticks.push(tick);
export function updateWorld(dt: number): void {
  time += dt;
  for (const tick of ticks) tick(dt, time);
}

/** Takes everything out of a group. Shared things (loaded models and their paint) are marked with `userData.shared` and stay in memory. */
export function empty(group: THREE.Object3D): void {
  group.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || o.userData.shared) return;
    (o.geometry as THREE.BufferGeometry).dispose();
    for (const m of [o.material].flat() as THREE.MeshStandardMaterial[]) {
      if (m.userData.shared) continue;
      m.map?.dispose();
      m.dispose();
    }
    if (o instanceof THREE.InstancedMesh) o.dispose();
  });
  group.clear();
}

export function clearWorld(): void {
  age++;
  empty(world);
  clearRoofs();
  ticks = [];
}

export function add<T extends THREE.Object3D>(object: T): T {
  home.add(object);
  return object;
}
