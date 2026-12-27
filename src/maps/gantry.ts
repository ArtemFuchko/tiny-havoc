import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { canvasTexture } from './textures';
import { pointAt, routeInfo } from './track';
import { add } from './world';

const HEIGHT = 14.4; // the camera flies under the banner
const NARROW = 17.6; // its legs never stand closer to the middle
let cloth: THREE.MeshStandardMaterial | null = null; // painted once for all maps

/** Steel arch with a checkered banner over the start line. */
export function buildGantry(): void {
  const parts: THREE.BufferGeometry[] = [];
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, tilt = 0): void => {
    parts.push(new THREE.BoxGeometry(w, h, d).rotateX(tilt).translate(x, y, z));
  };
  const reach = Math.max(NARROW, routeInfo(0).half + 4) + 1.2;
  for (const s of [-1, 1]) {
    for (const x of [-0.6, 0.6]) box(0.32, HEIGHT, 0.32, x, HEIGHT / 2, s * reach);
    for (let y = 1; y < HEIGHT; y += 1.6) box(1.4, 0.16, 0.2, 0, y, s * reach);
    box(2.2, 0.7, 1.6, 0, 0.35, s * reach);
  }
  for (const y of [HEIGHT, HEIGHT - 2.9]) for (const x of [-0.6, 0.6]) box(0.24, 0.24, reach * 2, x, y, 0);
  const steel = new THREE.Mesh(mergeGeometries(parts), new THREE.MeshStandardMaterial({ color: '#4c4e5c', roughness: 0.55, metalness: 0.3 }));
  steel.castShadow = true;

  cloth ??= new THREE.MeshStandardMaterial({ roughness: 0.8, map: canvasTexture(2048, 160, (c, w, h) => {
    const cell = h / 4;
    for (let x = 0; x < w / cell; x++) {
      for (let y = 0; y < 4; y++) {
        c.fillStyle = (x + y) % 2 ? '#15161c' : '#f6f3ee';
        c.fillRect(x * cell, y * cell, cell, cell);
      }
    }
    c.fillStyle = '#15161c';
    c.fillRect(w * 0.29, 0, w * 0.42, h);
    c.font = 'italic 800 132px Kanit, Arial, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#ffffff';
    c.fillText('TINY', w * 0.395, h * 0.56);
    c.fillStyle = '#ffa51f';
    c.fillText('HAVOC', w * 0.575, h * 0.56);
  }) });
  cloth.userData.shared = true;
  const arch = new THREE.Group();
  arch.add(steel);
  for (const s of [-1, 1]) {
    const face = new THREE.Mesh(new THREE.PlaneGeometry(reach * 2 - 0.6, 2.6), cloth);
    face.rotation.y = (s * Math.PI) / 2;
    face.position.set(s * 0.8, HEIGHT - 1.45, 0);
    arch.add(face);
  }
  const start = pointAt(0);
  arch.position.set(start.x, start.y, start.z);
  arch.rotation.y = Math.atan2(-start.tz, start.tx);
  add(arch);
}
