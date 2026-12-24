import * as THREE from 'three';
import { scene } from './renderer';

interface Puff { mesh: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>; fade: number }

const geometry = new THREE.SphereGeometry(0.55, 10, 8);
let puffs: Puff[] = [];

export function burst(position: THREE.Vector3, color = '#ffcf5a'): void {
  const material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8 });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.copy(position);
  scene.add(mesh);
  puffs.push({ mesh, fade: 2.8 });
}

function remove(p: Puff): void {
  scene.remove(p.mesh);
  p.mesh.material.dispose();
}

export function updateFx(dt: number): void {
  puffs = puffs.filter((p) => {
    p.mesh.scale.multiplyScalar(1 + dt * 2.2);
    p.mesh.material.opacity -= dt * p.fade;
    if (p.mesh.material.opacity > 0) return true;
    remove(p);
    return false;
  });
}

export function clearFx(): void {
  puffs.forEach(remove);
  puffs = [];
}
