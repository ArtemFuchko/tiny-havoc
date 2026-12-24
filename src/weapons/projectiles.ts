import * as THREE from 'three';
import { burst } from '../core/fx';
import { scene } from '../core/renderer';
import { state } from '../core/state';
import type { Racer, Weapon } from '../core/types';

interface Shot { mesh: THREE.Object3D; owner: Racer; kind: Weapon; life: number; vx: number; vz: number }

const STATS = {
  BLASTER: { life: 1.3, speed: 62, slow: 0.68, reach: 2.25, spark: '#ffe17b' },
  ROCKET: { life: 1.8, speed: 54, slow: 0.4, reach: 2.6, spark: '#ff713d' },
  MINE: { life: 8, speed: 0, slow: 0.38, reach: 2.35, spark: '#b4d17a' },
} as const;

const glow = (color: string, emissive: string): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: 1.5 });
const bulletMaterial = glow('#ffe06b', '#9a6810');
const rocketMaterial = glow('#ff7b32', '#a82a12');
const bulletGeometry = new THREE.SphereGeometry(0.22, 12, 10);
const rocketGeometry = new THREE.SphereGeometry(0.34, 12, 10);
const mineBody = new THREE.CylinderGeometry(0.52, 0.52, 0.28, 12);
const mineCap = new THREE.TorusGeometry(0.36, 0.09, 8, 16).rotateX(Math.PI / 2).translate(0, 0.14, 0);
const mineDark = new THREE.MeshStandardMaterial({ color: '#303a32' });
const mineYellow = new THREE.MeshStandardMaterial({ color: '#f0b943' });

let shots: Shot[] = [];

function createMesh(kind: Weapon): THREE.Object3D {
  if (kind === 'MINE') {
    const mine = new THREE.Group();
    mine.add(new THREE.Mesh(mineBody, mineDark), new THREE.Mesh(mineCap, mineYellow));
    return mine;
  }
  return kind === 'ROCKET' ? new THREE.Mesh(rocketGeometry, rocketMaterial) : new THREE.Mesh(bulletGeometry, bulletMaterial);
}

/** Bullets and rockets fly ahead of the car, mines drop behind it. */
export function shoot(owner: Racer, kind: Weapon): void {
  const { life, speed } = STATS[kind];
  const fx = Math.cos(owner.heading);
  const fz = -Math.sin(owner.heading);
  const reach = kind === 'MINE' ? -3.2 : 2.7;
  const mesh = createMesh(kind);
  mesh.position.set(owner.x + fx * reach, kind === 'MINE' ? 0.2 : 1.1, owner.z + fz * reach);
  scene.add(mesh);
  shots.push({ mesh, owner, kind, life, vx: fx * speed, vz: fz * speed });
}

function hit(shot: Shot, target: Racer): void {
  const { slow, spark } = STATS[shot.kind];
  target.speed *= slow;
  target.vx *= slow;
  target.vz *= slow;
  burst(shot.mesh.position, spark);
  if (target.isPlayer) state.damageFlash = 0.22;
  shot.life = 0;
}

export function updateShots(dt: number): void {
  for (const shot of shots) {
    shot.life -= dt;
    shot.mesh.position.x += shot.vx * dt;
    shot.mesh.position.z += shot.vz * dt;
    const { x, z } = shot.mesh.position;
    const target = state.racers.find((r) => r !== shot.owner && !r.finished && Math.hypot(r.x - x, r.z - z) < STATS[shot.kind].reach);
    if (target) hit(shot, target);
  }
  shots = shots.filter((shot) => {
    if (shot.life > 0) return true;
    scene.remove(shot.mesh);
    return false;
  });
}

export function clearShots(): void {
  shots.forEach((s) => scene.remove(s.mesh));
  shots = [];
}
