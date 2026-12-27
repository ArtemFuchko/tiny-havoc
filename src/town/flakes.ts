import * as THREE from 'three';
import { seeded } from '../maps/textures';

// Snow that falls slowly over the winter town, always around the place the camera looks at.
const MANY = 520;
const [WIDE, HIGH] = [90, 34]; // metres of the box they fall in
const random = seeded(19);
const home = new Float32Array(MANY * 3).map((_, i) => (random() - (i % 3 === 1 ? 0 : 0.5)) * (i % 3 === 1 ? HIGH : WIDE));
const places = new THREE.BufferAttribute(new Float32Array(MANY * 3), 3);
const picture = document.createElement('canvas');
picture.width = picture.height = 32;
const c = picture.getContext('2d') as CanvasRenderingContext2D;
const g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
g.addColorStop(0, 'rgba(255,255,255,1)');
g.addColorStop(0.45, 'rgba(255,255,255,.85)');
g.addColorStop(1, 'rgba(255,255,255,0)');
c.fillStyle = g;
c.fillRect(0, 0, 32, 32);
export const flakes = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', places), new THREE.PointsMaterial({ map: new THREE.CanvasTexture(picture), size: 0.42, transparent: true, opacity: 0.9, depthWrite: false, fog: false }));
flakes.frustumCulled = false;
flakes.visible = false;
let time = 0;

/** `x`, `z`: where the camera looks, in the town. */
export function updateFlakes(dt: number, x: number, z: number): void {
  if (!flakes.visible) return;
  time += dt;
  const wrap = (value: number, long: number): number => ((value % long) + long) % long;
  for (let i = 0; i < MANY; i++) {
    const [hx, hy, hz] = [home[i * 3] as number, home[i * 3 + 1] as number, home[i * 3 + 2] as number];
    const slow = 0.7 + (i % 7) * 0.09;
    places.setXYZ(i, x - WIDE / 2 + wrap(hx - x + WIDE / 2 + time * 0.8 * slow + Math.sin(time * 0.7 + i) * 0.8, WIDE), wrap(hy - time * 1.9 * slow, HIGH), z - WIDE / 2 + wrap(hz - z + WIDE / 2 + Math.cos(time * 0.5 + i * 2) * 0.8, WIDE));
  }
  places.needsUpdate = true;
}
