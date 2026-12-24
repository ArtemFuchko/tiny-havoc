import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { BodyPlan } from './bodies';
import { arch } from './shapes';
import type { CarSpec } from './specs';

/** Material slots; every part of a car goes into one of them, so a car is only a few draw calls. */
export type Slot = 'livery' | 'paint' | 'accent' | 'wing' | 'glass' | 'trim' | 'chrome' | 'rubber' | 'headlight' | 'taillight';
export type Triple = readonly [number, number, number];
export const SIDES = [-1, 1] as const;

export class PartBin {
  private readonly parts = new Map<Slot, THREE.BufferGeometry[]>();

  add(slot: Slot, geometry: THREE.BufferGeometry): void {
    const flat = geometry.index ? geometry.toNonIndexed() : geometry;
    this.parts.set(slot, [...(this.parts.get(slot) ?? []), flat]);
  }

  /** Box with chamfered long edges; `taper` narrows its top. */
  box(slot: Slot, [w, h, d]: Triple, [x, y, z]: Triple, tilt = 0, taper = 0.86): void {
    const g = new THREE.BoxGeometry(w, h, d).toNonIndexed();
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setXYZ(i, p.getX(i) * taper, p.getY(i), p.getZ(i) * (1 - (1 - taper) * Math.min(1, w / d)));
    g.computeVertexNormals();
    this.add(slot, g.rotateZ(tilt).translate(x, y, z));
  }

  /** Straight tube between two points. */
  tube(slot: Slot, radius: number, from: Triple, to: Triple, end = radius, sides = 8): void {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const g = new THREE.CylinderGeometry(end, radius, a.distanceTo(b), sides);
    const turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    this.add(slot, g.applyQuaternion(turn).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2));
  }

  merged(): [Slot, THREE.BufferGeometry][] {
    return [...this.parts].map(([slot, list]) => [slot, mergeGeometries(list)]);
  }
}

export const tailX = (p: BodyPlan): number => p.shell[0]?.[0] ?? -2.2;
export const noseX = (p: BodyPlan): number => p.shell[p.shell.length - 1]?.[0] ?? 2.2;
export const halfWidth = (p: BodyPlan, x: number): number => p.shell.reduce((best, s) => (Math.abs(s[0] - x) < Math.abs(best[0] - x) ? s : best))[1];

function addWheelArches(bin: PartBin, plan: BodyPlan, spec: CarSpec): void {
  for (const axle of [plan.wheels.rear, plan.wheels.front]) {
    const w = halfWidth(plan, axle.x);
    const well = axle.radius + 0.07;
    const y = axle.radius + spec.lift * 0.35;
    for (const s of SIDES) {
      bin.add('trim', new THREE.CylinderGeometry(well, well, 0.1, 20).rotateX(Math.PI / 2).translate(axle.x, y, s * (w - 0.03)));
      const slot = spec.kind === 'jeep' ? 'trim' : 'paint';
      bin.add(slot, arch(0.02, well + 0.07, 0.34).translate(axle.x, y, s > 0 ? w - 0.41 : 0.07 - w)); // closed fender
      bin.add(slot, arch(well, well + 0.1, 0.2).translate(axle.x, y, s > 0 ? w - 0.07 : -w - 0.13));
    }
  }
}

function addFront(bin: PartBin, plan: BodyPlan, lift: number): void {
  const x = noseX(plan);
  const { y, z, w, h } = plan.headlights;
  const [, noseHalf, bottom] = plan.shell[plan.shell.length - 1] ?? [0, 0.9, 0.4];
  const inner = z - w / 2 - 0.05;
  bin.box('trim', [0.14, h + 0.13, noseHalf * 1.86], [x - 0.03, y + lift, 0], 0, 0.96); // dark face around the lights
  for (const s of SIDES) bin.box('headlight', [0.12, h, w], [x + 0.03, y + lift, s * z], 0, 0.9);
  for (const k of [-0.22, 0.22]) bin.box('chrome', [0.05, 0.022, inner * 2], [x + 0.045, y + lift + h * k, 0]);
  bin.box('trim', [0.34, 0.2, noseHalf * 2.02], [x - 0.06, bottom + lift - 0.02, 0]);
}

function addRear(bin: PartBin, plan: BodyPlan, lift: number): void {
  const x = tailX(plan);
  const { y, z, w, h } = plan.taillights;
  const [, tailHalf, bottom] = plan.shell[0] ?? [0, 0.9, 0.5];
  bin.box('trim', [0.12, h + 0.13, tailHalf * 1.84], [x + 0.01, y + lift, 0], 0, 0.97);
  for (const s of SIDES) {
    bin.box('taillight', [0.1, h, w], [x - 0.05, y + lift, s * z], 0, 0.94);
    bin.tube('chrome', 0.12, [x + 0.2, bottom + lift - 0.06, s * 0.42], [x - 0.24, bottom + lift - 0.06, s * 0.42], 0.13, 10);
    bin.tube('trim', 0.085, [x, bottom + lift - 0.06, s * 0.42], [x - 0.25, bottom + lift - 0.06, s * 0.42], 0.09, 10);
  }
  bin.box('chrome', [0.04, 0.17, 0.42], [x - 0.05, y + lift - 0.22, 0]);
  bin.box('trim', [0.36, 0.24, tailHalf * 1.96], [x + 0.08, bottom + lift, 0]);
  for (const k of [-0.18, 0, 0.18]) bin.box('trim', [0.34, 0.16, 0.05], [x - 0.02, bottom + lift - 0.14, k]);
}

/** Arches, bumpers, lights, exhausts, mirrors and sills: everything common to all cars. */
export function addBasics(bin: PartBin, plan: BodyPlan, spec: CarSpec): void {
  const { lift } = spec;
  addWheelArches(bin, plan, spec);
  addFront(bin, plan, lift);
  addRear(bin, plan, lift);
  const [front, , cabinHalf, base] = plan.cabin.base;
  const from = plan.wheels.rear.x + plan.wheels.rear.radius + 0.12;
  const to = plan.wheels.front.x - plan.wheels.front.radius - 0.12;
  const middle = plan.shell[3] ?? [0, 1, 0.28];
  for (const s of SIDES) {
    bin.box('trim', [to - from, 0.15, 0.2], [(from + to) / 2, middle[2] + lift + 0.04, s * (middle[1] - 0.04)]);
    bin.box('paint', [0.16, 0.15, 0.24], [front - 0.28, base + lift + 0.2, s * (cabinHalf + 0.12)]);
    bin.box('trim', [0.2, 0.035, 0.03], [front - 1.1, base + lift - 0.17, s * (middle[1] + 0.005)]); // door handle
  }
}
