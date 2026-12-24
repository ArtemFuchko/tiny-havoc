import * as THREE from 'three';
import { scene } from '../core/renderer';

/** Everything that belongs to the current map hangs here, so another map can take its place. */
export const world = new THREE.Group();
scene.add(world);

/** Shared things (loaded models and their paint) are marked with `userData.shared` and stay in memory. */
export function clearWorld(): void {
  world.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || o.userData.shared) return;
    (o.geometry as THREE.BufferGeometry).dispose();
    for (const m of [o.material].flat() as THREE.MeshStandardMaterial[]) {
      if (m.userData.shared) continue;
      m.map?.dispose();
      m.dispose();
    }
    if (o instanceof THREE.InstancedMesh) o.dispose();
  });
  world.clear();
}

export function add<T extends THREE.Object3D>(object: T): T {
  world.add(object);
  return object;
}
