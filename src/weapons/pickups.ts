import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { sparkle } from '../core/fx';
import { scene } from '../core/renderer';
import { state } from '../core/state';
import type { Racer } from '../core/types';
import { canvasTexture, glowTexture } from '../maps/textures';
import { TRACK_LENGTH, pointAt } from '../maps/track';

interface Pickup { mesh: THREE.Group; respawn: number }

const ROWS = 9;
const HEIGHT = 1.6;
const RESPAWN = 6;
const pickups: Pickup[] = [];

/** Golden box with a question mark on every side. */
function crateMaterial(): THREE.Material {
  const map = canvasTexture(256, 256, (c, w, h) => {
    c.fillStyle = '#ffb21c';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#ffe27a';
    c.lineWidth = 26;
    c.strokeRect(13, 13, w - 26, h - 26);
    c.strokeStyle = '#d97a08';
    c.lineWidth = 7;
    c.strokeRect(30, 30, w - 60, h - 60);
    c.font = '800 190px Kanit, Arial, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#c96a05';
    c.fillText('?', w / 2 + 6, h / 2 + 18);
    c.fillStyle = '#ffffff';
    c.fillText('?', w / 2, h / 2 + 10);
  });
  return new THREE.MeshStandardMaterial({ map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.5, roughness: 0.35 });
}

export function buildPickups(): void {
  const box = new RoundedBoxGeometry(2.1, 2.1, 2.1, 2, 0.2);
  const material = crateMaterial();
  const halo = new THREE.SpriteMaterial({ map: glowTexture(), color: '#ffb02a', blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.55, transparent: true });
  for (let row = 0; row < ROWS; row++) {
    const p = pointAt(((row + 0.55) / ROWS) * TRACK_LENGTH);
    for (const offset of row % 2 ? [-7.5, 0, 7.5] : [-4, 4]) {
      const mesh = new THREE.Group();
      const crate = new THREE.Mesh(box, material);
      crate.castShadow = true;
      const glow = new THREE.Sprite(halo);
      glow.scale.setScalar(5.6);
      mesh.add(crate, glow);
      mesh.position.set(p.x - p.tz * offset, HEIGHT, p.z + p.tx * offset);
      scene.add(mesh);
      pickups.push({ mesh, respawn: 0 });
    }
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
    p.mesh.rotation.y += dt * 1.3;
    p.mesh.position.y = HEIGHT + Math.sin(state.elapsed * 2.8 + p.mesh.position.x) * 0.18;
    if (Math.hypot(player.x - p.mesh.position.x, player.z - p.mesh.position.z) > 2.7) continue;
    const rocket = Math.random() < 0.65;
    state.weapon = rocket ? 'ROCKET' : 'MINE';
    state.ammo = rocket ? 3 : 2;
    p.respawn = RESPAWN;
    p.mesh.visible = false;
    sparkle(p.mesh.position);
  }
}
