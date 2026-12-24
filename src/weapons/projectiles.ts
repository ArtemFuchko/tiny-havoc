import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { shakeCamera } from '../core/camera';
import { explode, trail } from '../core/fx';
import { scene } from '../core/renderer';
import { state } from '../core/state';
import type { Racer, Weapon } from '../core/types';

interface Shot { mesh: THREE.Object3D; owner: Racer; kind: Weapon; life: number; vx: number; vz: number }

const STATS = {
  BLASTER: { life: 1.2, speed: 100, slow: 0.7, reach: 2.3, spark: '#ffb52e', power: 0.55 },
  ROCKET: { life: 1.7, speed: 88, slow: 0.4, reach: 2.8, spark: '#ff7a1f', power: 1 },
  MINE: { life: 14, speed: 0, slow: 0.35, reach: 2.4, spark: '#ff8a2a', power: 1 },
} as const;

const glow = (color: string, emissive: string): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: 1.5 });
const bulletMaterial = glow('#ffd34d', '#ff9a1c');
const rocketMaterial = new THREE.MeshStandardMaterial({ color: '#f4efe6', emissive: '#ff6a1c', emissiveIntensity: 0.35, roughness: 0.4 });
const bulletGeometry = new THREE.SphereGeometry(0.24, 10, 8).scale(3.2, 1, 1);
const rocketGeometry = mergeGeometries([
  new THREE.CylinderGeometry(0.24, 0.24, 1.2, 12).toNonIndexed(),
  new THREE.ConeGeometry(0.24, 0.55, 12).translate(0, 0.87, 0).toNonIndexed(),
  ...[0, 1].map((i) => new THREE.BoxGeometry(0.86, 0.36, 0.06).translate(0, -0.45, 0).rotateY((i * Math.PI) / 2).toNonIndexed()),
]).rotateZ(-Math.PI / 2);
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
  const { life } = STATS[kind];
  const speed = STATS[kind].speed && STATS[kind].speed + Math.max(0, owner.speed) * 0.4;
  const fx = Math.cos(owner.heading);
  const fz = -Math.sin(owner.heading);
  const reach = kind === 'MINE' ? -3.4 : 3;
  const mesh = createMesh(kind);
  mesh.position.set(owner.x + fx * reach, kind === 'MINE' ? 0.2 : 1.1, owner.z + fz * reach);
  mesh.rotation.y = owner.heading;
  scene.add(mesh);
  shots.push({ mesh, owner, kind, life, vx: fx * speed, vz: fz * speed });
}

function hit(shot: Shot, target: Racer): void {
  const { slow, spark, power } = STATS[shot.kind];
  target.speed *= slow;
  target.vx *= slow;
  target.vz *= slow;
  explode(shot.mesh.position, spark, power);
  if (shot.owner.isPlayer) state.hits++;
  if (target.isPlayer) {
    state.damageFlash = 0.22;
    shakeCamera(1.1 * power);
  }
  shot.life = 0;
}

export function updateShots(dt: number): void {
  for (const shot of shots) {
    shot.life -= dt;
    shot.mesh.position.x += shot.vx * dt;
    shot.mesh.position.z += shot.vz * dt;
    const { x, z } = shot.mesh.position;
    if (shot.kind !== 'MINE') trail(shot.mesh.position, shot.kind === 'ROCKET' ? '#ff8a26' : '#ffc23a', shot.kind === 'ROCKET' ? 1.9 : 0.9);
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
