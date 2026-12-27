import * as THREE from 'three';
import { camera } from '../../core/renderer';
import { wet } from '../../core/wet';
import { add, onTick } from '../world';

// A shower: short bright strokes in a box around the camera, and drops on the glass.
const DROPS = 620;
const ROOM = { x: 74, y: 40, z: 74 };
const FALLS = 46; // m/s
const LONG = 0.034; // seconds that a stroke shows
const WIND = { x: 7, z: 3 };

export function buildRain(strong: number): void {
  const count = Math.round(DROPS * strong);
  const place = new THREE.BufferAttribute(new Float32Array(count * 6), 3).setUsage(THREE.DynamicDrawUsage);
  const drops = Array.from({ length: count }, () => ({ x: Math.random() * ROOM.x, y: Math.random() * ROOM.y, z: Math.random() * ROOM.z, fast: FALLS * (0.8 + Math.random() * 0.5) }));
  const strokes = add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', place), new THREE.LineBasicMaterial({ color: '#eaf6ff', transparent: true, opacity: 0.42, depthWrite: false })));
  strokes.frustumCulled = false;
  const wrap = (v: number, middle: number, size: number): number => middle - size / 2 + ((((v - middle + size / 2) % size) + size) % size);
  onTick((dt) => {
    wet.rain = strong;
    const { x, y, z } = camera.position;
    drops.forEach((d, i) => {
      d.x = wrap(d.x + WIND.x * dt, x, ROOM.x);
      d.y = wrap(d.y - d.fast * dt, y, ROOM.y);
      d.z = wrap(d.z + WIND.z * dt, z, ROOM.z);
      place.setXYZ(i * 2, d.x, d.y, d.z);
      place.setXYZ(i * 2 + 1, d.x - WIND.x * LONG, d.y + d.fast * LONG, d.z - WIND.z * LONG);
    });
    place.needsUpdate = true;
  });
}
