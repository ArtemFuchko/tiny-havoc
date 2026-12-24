import * as THREE from 'three';
import { sound } from '../audio/sounds';
import { explode } from '../core/fx';
import { scene } from '../core/renderer';
import { splash } from '../core/screen';
import { state } from '../core/state';
import type { Racer } from '../core/types';
import { canvasTexture } from '../maps/textures';
import { TRACK_LENGTH, TRACK_WIDTH, headingAt, pointAt } from '../maps/track';
import { spin } from './damage';

// Places on the road that spin a car: oil lakes and air strikes.
export interface Hazard {
  kind: 'oil' | 'strike';
  owner: Racer;
  progress: number;
  offset: number;
  along: number; // half length
  across: number; // half width
  route: number;
  life: number;
  mesh: THREE.Mesh;
}

const OIL_LIFE = 8;
const STRIKE_DELAY = 1.6;
const STRIKE_RADIUS = 6.5;

let hazards: Hazard[] = [];
export const activeHazards = (): readonly Hazard[] => hazards;

const oilPicture = canvasTexture(256, 256, (c, w) => {
  c.translate(w / 2, w / 2);
  const g = c.createRadialGradient(-20, -20, 8, 0, 0, 120);
  g.addColorStop(0, '#4b3f72');
  g.addColorStop(0.35, '#17131f');
  g.addColorStop(1, '#0b090f');
  c.fillStyle = g;
  c.beginPath();
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const r = 106 + Math.sin(a * 5) * 9 + Math.sin(a * 3 + 1) * 8;
    c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  c.fill();
  c.strokeStyle = 'rgba(150,220,255,.35)';
  c.lineWidth = 7;
  c.beginPath();
  c.ellipse(-34, -40, 46, 16, -0.6, 0, Math.PI * 1.2);
  c.stroke();
});
const targetPicture = canvasTexture(256, 256, (c, w) => {
  c.translate(w / 2, w / 2);
  c.strokeStyle = '#ff2a1c';
  c.lineWidth = 15;
  for (const r of [112, 62]) {
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.stroke();
  }
  for (let i = 0; i < 4; i++) {
    c.rotate(Math.PI / 2);
    c.beginPath();
    c.moveTo(24, 0);
    c.lineTo(122, 0);
    c.stroke();
  }
});
const decal = (map: THREE.Texture): THREE.Material =>
  new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
const materials = { oil: decal(oilPicture), strike: decal(targetPicture) };
const plane = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);

function place(kind: Hazard['kind'], owner: Racer, route: number, progress: number, offset: number, along: number, across: number, life: number): void {
  const mesh = new THREE.Mesh(plane, materials[kind]);
  const p = pointAt(progress, route);
  mesh.position.set(p.x - p.tz * offset, p.y + 0.05, p.z + p.tx * offset);
  mesh.rotation.set(0, headingAt(progress, route), Math.atan(p.slope), 'YXZ');
  mesh.scale.set(along * 1.15, 1, across * 1.15);
  mesh.renderOrder = 1;
  scene.add(mesh);
  hazards.push({ kind, owner, route, progress, offset, along, across, life, mesh });
}

/** Covers the half of the road the owner is driving on. */
export function spillOil(owner: Racer): void {
  const half = TRACK_WIDTH / 4;
  const onMain = owner.route === 0;
  place('oil', owner, owner.route, owner.progress - 9, onMain ? Math.sign(owner.offset || 1) * half : 0, 6.5, onMain ? half : 3, OIL_LIFE);
}

/** Marks the spot where the target will be; it can still brake or steer away. */
export function callStrike(owner: Racer, target: Racer): void {
  place('strike', owner, target.route, target.progress + Math.max(0, target.speed) * STRIKE_DELAY, target.offset, STRIKE_RADIUS, STRIKE_RADIUS, STRIKE_DELAY);
}

/** Metres from a hazard to a car along the road, the short way round the lap. */
export function gapTo(hazard: { progress: number }, car: Racer): number {
  const laps = (hazard.progress - car.progress) / TRACK_LENGTH;
  return (laps - Math.round(laps)) * TRACK_LENGTH;
}

const inside = (h: Hazard, car: Racer): boolean => car.route === h.route && car.y - car.road < 1.5 && (gapTo(h, car) / h.along) ** 2 + ((car.offset - h.offset) / h.across) ** 2 < 1;

function land(strike: Hazard): void {
  const { x, y, z } = strike.mesh.position;
  for (const [dx, dz] of [[0, 0], [3, 2], [-3, 2], [1, -3]] as const) explode({ x: x + dx, y: y + 0.55, z: z + dz }, '#ff6a1c', 1.3);
  sound('explosion', { x, z });
  for (const r of state.racers) if (r !== strike.owner && inside(strike, r)) spin(r, strike.owner);
}

export function updateHazards(dt: number): void {
  hazards = hazards.filter((h) => {
    h.life -= dt;
    if (h.kind === 'oil') {
      for (const r of state.racers) if (r !== h.owner && inside(h, r) && spin(r, h.owner) && r.isPlayer) splash('oil', 4, 1.1);
    } else {
      h.mesh.visible = Math.sin(h.life * 26) > -0.4;
      if (h.life <= 0) land(h);
    }
    if (h.life > 0) return true;
    scene.remove(h.mesh);
    return false;
  });
}

export function clearHazards(): void {
  hazards.forEach((h) => scene.remove(h.mesh));
  hazards = [];
}
