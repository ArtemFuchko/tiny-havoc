import * as THREE from 'three';
import { camera } from '../../core/renderer';
import { glowTexture } from '../textures';
import { add, onTick } from '../world';
import { eveningSky, skyline } from './surfaces';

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

const FLAKES = 700;
const ROOM = { x: 90, y: 46, z: 90 };

/** Snowflakes live in a box around the camera and come back on the other side when they leave it. */
export function buildSnowfall(): void {
  const place = new THREE.BufferAttribute(new Float32Array(FLAKES * 3), 3).setUsage(THREE.DynamicDrawUsage);
  for (let i = 0; i < FLAKES; i++) place.setXYZ(i, Math.random() * ROOM.x, Math.random() * ROOM.y, Math.random() * ROOM.z);
  const material = new THREE.PointsMaterial({ map: glowTexture(), color: '#ffffff', size: 0.62, transparent: true, opacity: 0.85, depthWrite: false });
  const flakes = add(new THREE.Points(new THREE.BufferGeometry().setAttribute('position', place), material));
  flakes.frustumCulled = false;
  const wrap = (v: number, middle: number, size: number): number => middle - size / 2 + ((((v - middle + size / 2) % size) + size) % size);
  onTick((dt, time) => {
    const { x, y, z } = camera.position;
    for (let i = 0; i < FLAKES; i++) {
      const sway = Math.sin(time * 1.3 + i) * 2.2;
      place.setXYZ(i, wrap(place.getX(i) + sway * dt, x, ROOM.x), wrap(place.getY(i) - (5 + (i % 5)) * dt, y, ROOM.y), wrap(place.getZ(i) + (1.6 - sway * 0.5) * dt, z, ROOM.z));
    }
    place.needsUpdate = true;
  });
}
