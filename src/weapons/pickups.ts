import * as THREE from 'three';
import { burst } from '../core/fx';
import { scene } from '../core/renderer';
import { state } from '../core/state';
import type { Racer } from '../core/types';
import { TRACK_LENGTH, pointAt } from '../maps/track';

interface Pickup { mesh: THREE.Group; respawn: number }

const COUNT = 12;
const HEIGHT = 0.95;
const RESPAWN = 9;
const pickups: Pickup[] = [];

export function buildPickups(): void {
  const gem = new THREE.OctahedronGeometry(0.8, 0);
  const ring = new THREE.TorusGeometry(1.05, 0.08, 8, 24).rotateX(Math.PI / 2);
  const gold = new THREE.MeshStandardMaterial({ color: '#ffd45b', emissive: '#d68a16', emissiveIntensity: 1.6, metalness: 0.45, roughness: 0.25 });
  const pale = new THREE.MeshStandardMaterial({ color: '#fff1b8', emissive: '#e4b83b', emissiveIntensity: 1.2 });
  for (let i = 0; i < COUNT; i++) {
    const p = pointAt(((i + 0.6) / COUNT) * TRACK_LENGTH);
    const side = i % 2 ? 3.1 : -3.1;
    const mesh = new THREE.Group();
    const crystal = new THREE.Mesh(gem, gold);
    crystal.castShadow = true;
    mesh.add(crystal, new THREE.Mesh(ring, pale));
    mesh.position.set(p.x - p.tz * side, HEIGHT, p.z + p.tx * side);
    scene.add(mesh);
    pickups.push({ mesh, respawn: 0 });
  }
}

export function resetPickups(): void {
  for (const p of pickups) {
    p.respawn = 0;
    p.mesh.visible = true;
  }
}

export function updatePickups(player: Racer, dt: number): void {
  for (const p of pickups) {
    if (p.respawn > 0) {
      p.respawn -= dt;
      p.mesh.visible = p.respawn <= 0;
      continue;
    }
    p.mesh.rotation.y += dt * 1.7;
    p.mesh.position.y = HEIGHT + Math.sin(state.elapsed * 2.8 + p.mesh.position.x) * 0.18;
    if (Math.hypot(player.x - p.mesh.position.x, player.z - p.mesh.position.z) > 2.9) continue;
    const rocket = Math.random() < 0.65;
    state.weapon = rocket ? 'ROCKET' : 'MINE';
    state.ammo = rocket ? 3 : 2;
    p.respawn = RESPAWN;
    p.mesh.visible = false;
    burst(p.mesh.position, '#f8d25f');
  }
}
