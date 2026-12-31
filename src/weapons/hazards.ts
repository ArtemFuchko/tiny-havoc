import * as THREE from 'three';
import { scene } from '../core/renderer';
import { splash } from '../core/wet';
import { state } from '../core/state';
import type { Racer } from '../core/types';
import { canvasTexture } from '../maps/textures';
import { real } from '../maps/stunts';
import { TRACK_LENGTH, pointAt } from '../maps/track';
import { spin } from './damage';

// Places on the road that spin a car: oil lakes and the marks of an air strike (`strike`).
export interface Hazard {
  kind: 'oil' | 'strike';
  owner: Racer;
  progress: number;
  offset: number;
  along: number; // half length
  across: number; // half width
  route: number;
  life: number;
  hunting: number; // seconds until a strike mark stands still, before that nobody can dodge it
  target: Racer | null;
  x: number; y: number; z: number; // its middle
  mesh: THREE.Mesh;
}

const OIL_LIFE = 8;
const EDGE = 1.15; // pictures are a little larger than the place that hurts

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
/** Something painted on the road. */
export const decal = (map: THREE.Texture): THREE.MeshBasicMaterial =>
  new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
const oilMaterial = decal(oilPicture);

export type Spot = Pick<Hazard, 'route' | 'progress' | 'offset'>;
const SHEET = new THREE.PlaneGeometry(2, 2, 6, 6).rotateX(-Math.PI / 2);
export function createSheet(material: THREE.Material, order = 1): THREE.Mesh {
  const mesh = new THREE.Mesh(SHEET.clone(), material);
  mesh.renderOrder = order;
  mesh.frustumCulled = false; // its corners lie on the road, far from its own origin
  scene.add(mesh);
  return mesh;
}
export function removeSheet(mesh: THREE.Mesh): void {
  scene.remove(mesh);
  mesh.geometry.dispose();
}

/** Lays a picture on the road like cloth: it follows bends, slopes and hilltops. `turn` rotates the picture itself. */
export function drape(mesh: THREE.Mesh, { route, progress, offset }: Spot, along: number, across: number, turn = 0): void {
  const flat = SHEET.getAttribute('position');
  const [place, picture] = [mesh.geometry.getAttribute('position'), mesh.geometry.getAttribute('uv')];
  const [c, s] = [Math.cos(turn) / 2, Math.sin(turn) / 2];
  for (let i = 0; i < flat.count; i++) {
    const [u, v] = [flat.getX(i), flat.getZ(i)];
    const p = pointAt(progress + u * along * EDGE, route);
    const side = offset + v * across * EDGE;
    const { x, y, z } = real({ x: p.x - p.tz * side, y: p.y + p.bank * side + 0.06, z: p.z + p.tx * side }, progress + u * along, route);
    place.setXYZ(i, x, y, z);
    picture.setXY(i, 0.5 + u * c - v * s, 0.5 + u * s + v * c);
  }
  place.needsUpdate = picture.needsUpdate = true;
}

export function moveHazard(h: Hazard, spot: Spot, turn = 0): void {
  Object.assign(h, spot);
  const p = pointAt(h.progress, h.route);
  Object.assign(h, { x: p.x - p.tz * h.offset, y: p.y + p.bank * h.offset, z: p.z + p.tx * h.offset });
  drape(h.mesh, h, h.along, h.across, turn);
}

export function place(what: Omit<Hazard, 'mesh' | 'x' | 'y' | 'z'>, material: THREE.Material): Hazard {
  const h: Hazard = { ...what, x: 0, y: 0, z: 0, mesh: createSheet(material) };
  moveHazard(h, h);
  hazards.push(h);
  return h;
}

export function remove(h: Hazard): void {
  removeSheet(h.mesh);
  hazards = hazards.filter((other) => other !== h);
}

const PUDDLE = 6.5; // metres to each side, it begins at the middle of the road
/** Covers the side of the road the owner is driving on. */
export function spillOil(owner: Racer): void {
  const onMain = owner.route === 0;
  const spot = { route: owner.route, progress: owner.progress - 9, offset: onMain ? Math.sign(owner.offset || 1) * PUDDLE : 0 };
  place({ kind: 'oil', owner, ...spot, along: 6.5, across: onMain ? PUDDLE : 3, life: OIL_LIFE, hunting: 0, target: null }, oilMaterial);
}

/** Metres from a hazard to a car along the road, the short way round the lap. */
export function gapTo(hazard: { progress: number }, car: Racer): number {
  const laps = (hazard.progress - car.progress) / TRACK_LENGTH;
  return (laps - Math.round(laps)) * TRACK_LENGTH;
}

export const inside = (h: Hazard, car: Racer): boolean => car.route === h.route && car.y - car.road < 1.5 && (gapTo(h, car) / h.along) ** 2 + ((car.offset - h.offset) / h.across) ** 2 < 1;

export function updateHazards(dt: number): void {
  for (const h of [...hazards]) {
    h.life -= dt;
    if (h.kind === 'oil') for (const r of state.racers) if (r !== h.owner && inside(h, r) && spin(r, h.owner, false) && r.isPlayer) splash('oil', 4, 1.1);
    if (h.life <= 0) remove(h);
  }
}

export function clearHazards(): void {
  hazards.forEach((h) => removeSheet(h.mesh));
  hazards = [];
}
