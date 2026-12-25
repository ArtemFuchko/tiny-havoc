import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { sound } from '../audio/sounds';
import { sparkle } from '../core/fx';
import { scene } from '../core/renderer';
import { state } from '../core/state';
import type { Racer } from '../core/types';
import { canvasTexture, glowTexture } from '../maps/textures';
import { TRACK_LENGTH, pointAt, solidFrom } from '../maps/track';
import { MAX_CHARGES } from './abilities';

type Kind = 'charge' | 'shield';
interface Pickup { kind: Kind; mesh: THREE.Group; x: number; y: number; z: number; respawn: number }

const CHARGE_ROWS = 5; // rows of golden crates per lap
const SHIELDS = 2; // blue crates per lap, at the edge of the road
const HEIGHT = 1.6;
const REACH = 2.7;
const WIDE_REACH = 4.2; // Cute collects from further away
const RESPAWN: Record<Kind, number> = { charge: 1.5, shield: 12 };
const SHIELD_TIME = 8;

const COLORS: Record<Kind, { face: string; edge: string; line: string; glow: string }> = {
  charge: { face: '#ffb21c', edge: '#ffe27a', line: '#c96a05', glow: '#ffb02a' },
  shield: { face: '#1f8df2', edge: '#a5dcff', line: '#0b4fa3', glow: '#3fa9ff' },
};

let pickups: Pickup[] = [];
let time = 0;
const crateLooks = new Map<Kind, THREE.Material>();

/** Golden boxes carry a question mark, blue ones a shield. */
function crateMaterial(kind: Kind): THREE.Material {
  const known = crateLooks.get(kind);
  if (known) return known;
  const { face, edge, line } = COLORS[kind];
  const map = canvasTexture(256, 256, (c, w, h) => {
    c.fillStyle = face;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = edge;
    c.lineWidth = 26;
    c.strokeRect(13, 13, w - 26, h - 26);
    c.strokeStyle = line;
    c.lineWidth = 7;
    c.strokeRect(30, 30, w - 60, h - 60);
    c.font = '800 190px Kanit, Arial, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (const [color, d] of [[line, 7], ['#ffffff', 0]] as const) {
      c.fillStyle = color;
      if (kind === 'charge') c.fillText('?', w / 2 + d, h / 2 + 10 + d);
      else c.fill(new Path2D(`M${128 + d} ${52 + d}l62 22v50c0 42-26 68-62 84c-36-16-62-42-62-84v-50z`));
    }
  });
  const look = new THREE.MeshStandardMaterial({ map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.5, roughness: 0.35 });
  crateLooks.set(kind, look);
  return look;
}

/** Puts the crates of the current map on the road. */
export function buildPickups(): void {
  pickups.forEach((p) => scene.remove(p.mesh));
  pickups = [];
  const box = new RoundedBoxGeometry(2.1, 2.1, 2.1, 2, 0.2);
  const glowMap = glowTexture();
  const place = (kind: Kind, material: THREE.Material, halo: THREE.SpriteMaterial, metres: number, offset: number): void => {
    const p = pointAt(solidFrom(metres) + (pointAt(metres).solid ? 0 : 8)); // never over a hole
    const mesh = new THREE.Group();
    const crate = new THREE.Mesh(box, material);
    crate.castShadow = true;
    const glow = new THREE.Sprite(halo);
    glow.scale.setScalar(5.6);
    mesh.add(crate, glow);
    mesh.position.set(p.x - p.tz * offset, p.y + HEIGHT, p.z + p.tx * offset);
    scene.add(mesh);
    pickups.push({ kind, mesh, x: mesh.position.x, y: mesh.position.y, z: mesh.position.z, respawn: 0 });
  };
  const look = (kind: Kind): [THREE.Material, THREE.SpriteMaterial] => [
    crateMaterial(kind),
    new THREE.SpriteMaterial({ map: glowMap, color: COLORS[kind].glow, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.55, transparent: true }),
  ];
  const gold = look('charge');
  const blue = look('shield');
  for (let row = 0; row < CHARGE_ROWS; row++) {
    for (const offset of [-9, -3, 3, 9]) place('charge', ...gold, ((row + 0.45) / CHARGE_ROWS) * TRACK_LENGTH, offset);
  }
  for (let i = 0; i < SHIELDS; i++) place('shield', ...blue, ((i + 0.3) / SHIELDS) * TRACK_LENGTH, i % 2 ? 12.4 : -12.4);
}

export function resetPickups(): void {
  for (const p of pickups) {
    p.respawn = 0;
    p.mesh.visible = true;
  }
}

function collect(p: Pickup, car: Racer): void {
  if (p.kind === 'charge') car.charges = Math.min(MAX_CHARGES, car.charges + 1);
  else car.shield = SHIELD_TIME;
  p.respawn = RESPAWN[p.kind];
  p.mesh.visible = false;
  sparkle(p.mesh.position, COLORS[p.kind].glow);
  if (car.isPlayer) state.deeds.crates++;
  if (car.isPlayer) sound(p.kind === 'charge' ? 'crate' : 'shield');
}

export function updatePickups(dt: number): void {
  time += dt;
  for (const p of pickups) {
    if (p.respawn > 0) {
      p.respawn -= dt;
      p.mesh.visible = p.respawn <= 0;
      continue;
    }
    p.mesh.rotation.y += dt * 1.3;
    p.mesh.position.y = p.y + Math.sin(time * 2.8 + p.x) * 0.18;
    const taker = state.racers.find((r) => !r.finished && r.stun <= 0 && Math.abs(r.y + HEIGHT - p.y) < 3 && Math.hypot(r.x - p.x, r.z - p.z) < (r.spec.action === 'heart' ? WIDE_REACH : REACH));
    if (taker) collect(p, taker);
  }
}
