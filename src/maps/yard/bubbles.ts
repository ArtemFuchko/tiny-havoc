import * as THREE from 'three';
import type { Racer } from '../../core/types';
import { above } from '../stunts';
import { canvasTexture } from '../textures';
import { add, onTick } from '../world';

// Soap bubbles: some hang around a place for ever, the others come from cars, rise and burst.
const MANY = 260;
const RESIDENTS = 70;

let picture: THREE.Texture | null = null;
/** A thin skin in all colours with a bright spot. */
const bubblePicture = (): THREE.Texture => (picture ??= canvasTexture(64, 64, (c) => {
  const skin = c.createRadialGradient(32, 32, 15, 32, 32, 30);
  for (const [at, color] of [[0, 'rgba(255,255,255,.06)'], [0.55, 'rgba(190,235,255,.28)'], [0.78, 'rgba(255,190,240,.7)'], [0.9, 'rgba(180,255,245,.95)'], [1, 'rgba(255,255,255,0)']] as const) skin.addColorStop(at, color);
  c.fillStyle = skin;
  c.fillRect(0, 0, 64, 64);
  c.fillStyle = 'rgba(255,255,255,.95)';
  c.beginPath();
  c.ellipse(22, 21, 6, 4, -0.7, 0, Math.PI * 2);
  c.fill();
}));

interface Bubble { x: number; y: number; z: number; vx: number; vy: number; vz: number; left: number; size: number }
export interface Bubbles { blow: (car: Racer, many: number, dt: number) => void; fill: (middle: THREE.Vector3, reach: number) => void }

export function buildBubbles(): Bubbles {
  const mesh = add(new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: bubblePicture(), transparent: true, depthWrite: false, fog: false }), MANY));
  mesh.frustumCulled = false;
  mesh.userData.shared = true;
  const all = Array.from({ length: MANY }, (): Bubble => ({ x: 0, y: -999, z: 0, vx: 0, vy: 0, vz: 0, left: 0, size: 1 }));
  let next = RESIDENTS;
  let home: { middle: THREE.Vector3; reach: number } | null = null;
  const settle = (b: Bubble, low = false): void => {
    if (!home) return;
    const { middle, reach } = home;
    const a = Math.random() * Math.PI * 2;
    const far = Math.sqrt(Math.random()) * reach;
    Object.assign(b, { x: middle.x + Math.cos(a) * far, y: middle.y + (low ? Math.random() : 1) * 16, z: middle.z + Math.sin(a) * far, vx: Math.random() - 0.5, vy: 0.8 + Math.random() * 1.6, vz: Math.random() - 0.5, left: 4 + Math.random() * 9, size: 0.5 + Math.random() ** 2 * 2.2 });
    b.y -= low ? 0 : 15;
  };
  const [matrix, at, scale] = [new THREE.Matrix4(), new THREE.Vector3(), new THREE.Vector3()];
  onTick((dt, time) => {
    const camera = mesh.userData.eye as THREE.Quaternion | undefined;
    all.forEach((b, i) => {
      b.left -= dt;
      if (b.left <= 0 && i < RESIDENTS) settle(b);
      b.x += (b.vx + Math.sin(time * 1.7 + i) * 0.6) * dt;
      b.y += b.vy * dt;
      b.z += (b.vz + Math.cos(time * 1.4 + i) * 0.6) * dt;
      b.vx *= 1 - 1.6 * dt;
      b.vz *= 1 - 1.6 * dt;
      const shown = b.left > 0 ? b.size * Math.min(1, b.left * 5) : 0;
      mesh.setMatrixAt(i, matrix.compose(at.set(b.x, b.y, b.z), camera ?? still, scale.setScalar(shown)));
    });
    mesh.instanceMatrix.needsUpdate = true;
  });
  mesh.onBeforeRender = (_, __, camera) => void (mesh.userData.eye = camera.quaternion);
  return {
    blow(car, many, dt) {
      if (Math.random() > many * dt) return;
      const b = all[next] as Bubble;
      next = next + 1 < MANY ? next + 1 : RESIDENTS;
      const { x, y, z } = above(car, 0.8 + Math.random() * 1.4);
      Object.assign(b, { x: x + (Math.random() - 0.5) * 2.4, y, z: z + (Math.random() - 0.5) * 2.4, vx: car.vx * 0.55 + (Math.random() - 0.5) * 6, vy: 1.5 + Math.random() * 3, vz: car.vz * 0.55 + (Math.random() - 0.5) * 6, left: 0.8 + Math.random() * 1.3, size: 0.3 + Math.random() ** 2 * 1.1 });
    },
    fill(middle, reach) {
      home = { middle, reach };
      all.slice(0, RESIDENTS).forEach((b) => settle(b, true));
    },
  };
}
const still = new THREE.Quaternion();
