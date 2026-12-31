import * as THREE from 'three';
import { ParticlePool, type Particle } from './particles';
import { camera, renderer } from './renderer';

const glow = new ParticlePool(700, true);
const smoke = new ParticlePool(420, false);
const palette = new Map<string, THREE.Color>();
const color = (hex: string): THREE.Color => {
  const known = palette.get(hex) ?? new THREE.Color(hex);
  palette.set(hex, known);
  return known;
};
const spread = (v: number): number => (Math.random() - 0.5) * 2 * v;
const base: Particle = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 0.4, size: 1, grow: 0, gravity: 0, color: color('#ffffff'), alpha: 1 };

/** Fireball, flying sparks and a puff of smoke. `power` 1 is a rocket hit. */
export function explode(at: { x: number; y: number; z: number }, hex: string, power = 1): void {
  const { x, z } = at;
  const y = at.y + 0.3;
  glow.emit({ ...base, x, y, z, life: 0.22, size: 7 * power, grow: 14 * power, color: color('#fff0b8') });
  for (let i = 0; i < 9 * power; i++) {
    glow.emit({ ...base, x: x + spread(0.6), y: y + spread(0.4), z: z + spread(0.6), vx: spread(6), vy: 2 + spread(3), vz: spread(6), life: 0.3 + Math.random() * 0.25, size: 2.6 * power, grow: 2, color: color(hex) });
  }
  for (let i = 0; i < 20 * power; i++) {
    glow.emit({ ...base, x, y, z, vx: spread(17), vy: 4 + Math.random() * 11, vz: spread(17), gravity: 26, life: 0.45 + Math.random() * 0.4, size: 0.55, color: color('#ffb340') });
  }
  for (let i = 0; i < 5 * power; i++) {
    smoke.emit({ ...base, x: x + spread(1), y, z: z + spread(1), vx: spread(3), vy: 3 + Math.random() * 2, vz: spread(3), life: 0.8 + Math.random() * 0.4, size: 2, grow: 4, color: color('#4b4644'), alpha: 0.5 });
  }
}

/** Golden sparkle when a crate is collected. */
export function sparkle(at: { x: number; y: number; z: number }, hex = '#ffc63b'): void {
  for (let i = 0; i < 22; i++) {
    glow.emit({ ...base, x: at.x, y: at.y, z: at.z, vx: spread(9), vy: spread(8) + 4, vz: spread(9), gravity: 9, life: 0.5, size: 0.9, color: color(hex) });
  }
}

/** A ball of coloured stars high in the air. `size` 1 is 30 m wide. */
export function firework(at: { x: number; y: number; z: number }, hex: string, size = 1): void {
  glow.emit({ ...base, ...at, life: 0.2, size: 12 * size, grow: 30 * size, color: color('#fff6d8') });
  for (let i = 0; i < 44; i++) {
    // Evenly over a ball, with a second, slower one inside in white.
    const [up, turn, fast] = [1 - (2 * (i + 0.5)) / 44, i * 2.4, (i % 4 ? 21 : 11) * size];
    const flat = Math.sqrt(1 - up * up);
    const star = { ...base, ...at, vx: Math.cos(turn) * flat * fast, vy: up * fast + 3, vz: Math.sin(turn) * flat * fast, gravity: 9, life: 0.85 + (i % 5) * 0.09, color: color(i % 4 ? hex : '#ffffff') };
    smoke.emit({ ...star, size: 4.4 * size, grow: -2.2 * size }); // full colour also before a bright sky
    glow.emit({ ...star, size: 1.7 * size, grow: -0.9 * size });
  }
}

export function trail(at: { x: number; y: number; z: number }, hex: string, size: number): void {
  glow.emit({ ...base, x: at.x + spread(0.08), y: at.y + spread(0.08), z: at.z + spread(0.08), life: 0.26, size, grow: -size * 2.4, color: color(hex) });
}

export function dust(x: number, y: number, z: number): void {
  smoke.emit({ ...base, x: x + spread(0.8), y: y + 0.3, z: z + spread(0.8), vx: spread(1.5), vy: 1.6, vz: spread(1.5), life: 0.55, size: 1.1, grow: 3.4, color: color('#b9a37a'), alpha: 0.4 });
}

/** From metal that slides over the road. */
export function sparks(x: number, y: number, z: number): void {
  glow.emit({ ...base, x, y: y + 0.15, z, vx: spread(7), vy: 2 + Math.random() * 6, vz: spread(7), gravity: 24, life: 0.3 + Math.random() * 0.3, size: 0.42, color: color('#ffc04a') });
}

/** Black smoke of a car that burns. */
export function soot(x: number, y: number, z: number): void {
  smoke.emit({ ...base, x: x + spread(0.7), y, z: z + spread(0.7), vx: spread(0.8), vy: 3 + Math.random() * 1.6, vz: spread(0.8), life: 1 + Math.random() * 0.5, size: 1.5, grow: 2.6, color: color('#2c2a2d'), alpha: 0.6 });
  glow.emit({ ...base, x: x + spread(0.8), y: y - 0.2, z: z + spread(0.8), vx: spread(0.6), vy: 2.4, vz: spread(0.6), life: 0.34, size: 1.5, grow: -2, color: color('#ff8a24') });
}

/** Thick white smoke from burning tyres. */
export function tyreSmoke(x: number, y: number, z: number): void {
  smoke.emit({ ...base, x: x + spread(0.3), y: y + 0.35, z: z + spread(0.3), vx: spread(1.8), vy: 1.1 + Math.random(), vz: spread(1.8), life: 0.7 + Math.random() * 0.4, size: 1.3, grow: 3.6, color: color('#f1eff4'), alpha: 0.42 });
}

export function updateFx(dt: number): void {
  const pixels = renderer.domElement.height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
  glow.update(dt, pixels);
  smoke.update(dt, pixels);
}

export function clearFx(): void {
  glow.clear();
  smoke.clear();
}
