import * as THREE from 'three';
import { camera } from '../../core/renderer';
import { glowTexture } from '../textures';
import { add, onTick } from '../world';
import { eveningSky, skyline } from './skies';

/** Sky and far houses travel with the camera, so they never come closer. */
export function buildSky(): void {
  const sky = add(new THREE.Mesh(new THREE.SphereGeometry(820, 32, 16), new THREE.MeshBasicMaterial({ map: eveningSky(), side: THREE.BackSide, fog: false, depthWrite: false })));
  sky.renderOrder = -2;
  const map = skyline();
  map.repeat.set(3, 1);
  const town = add(new THREE.Mesh(new THREE.CylinderGeometry(700, 700, 210, 48, 1, true), new THREE.MeshBasicMaterial({ map, side: THREE.BackSide, transparent: true, fog: false, depthWrite: false })));
  town.renderOrder = -1;
  onTick(() => {
    sky.position.copy(camera.position);
    town.position.set(camera.position.x, 88, camera.position.z);
  });
}

/** How it snows: how many flakes at once, how big, how fast they fall and how hard the wind drives them, m/s. */
export interface Flakes { many: number; size: number; fall: number; wind: number; hidden: boolean }
const USUAL: Flakes = { many: 700, size: 0.62, fall: 1, wind: 1.6, hidden: false };
const ROOM = { x: 90, y: 46, z: 90 };

/** Snowflakes live in a box around the camera and come back on the other side when they leave it. What it returns can be changed while it snows. */
export function buildSnowfall(look: Partial<Flakes> = {}): Flakes {
  const now = { ...USUAL, ...look };
  const FLAKES = now.many;
  const place = new THREE.BufferAttribute(new Float32Array(FLAKES * 3), 3).setUsage(THREE.DynamicDrawUsage);
  for (let i = 0; i < FLAKES; i++) place.setXYZ(i, Math.random() * ROOM.x, Math.random() * ROOM.y, Math.random() * ROOM.z);
  const material = new THREE.PointsMaterial({ map: glowTexture(), color: '#ffffff', size: now.size, transparent: true, opacity: 0.85, depthWrite: false });
  const flakes = add(new THREE.Points(new THREE.BufferGeometry().setAttribute('position', place), material));
  flakes.frustumCulled = false;
  const wrap = (v: number, middle: number, size: number): number => middle - size / 2 + ((((v - middle + size / 2) % size) + size) % size);
  onTick((dt, time) => {
    const { x, y, z } = camera.position;
    flakes.visible = !now.hidden;
    flakes.geometry.setDrawRange(0, now.many);
    for (let i = 0; i < now.many; i++) {
      const sway = Math.sin(time * 1.3 + i) * 2.2;
      place.setXYZ(i, wrap(place.getX(i) + sway * dt, x, ROOM.x), wrap(place.getY(i) - (5 + (i % 5)) * now.fall * dt, y, ROOM.y), wrap(place.getZ(i) + (now.wind - sway * 0.5) * dt, z, ROOM.z));
    }
    place.needsUpdate = true;
  });
  return now;
}
