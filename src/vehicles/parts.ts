import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { BodyPlan } from './bodies';
import type { CarSpec, Extra } from './specs';

/** Material slots; every part of a car goes into one of them, so a car is only a few draw calls. */
export type Slot = 'livery' | 'paint' | 'accent' | 'glass' | 'trim' | 'chrome' | 'headlight' | 'taillight';
type Triple = readonly [number, number, number];

export class PartBin {
  private readonly parts = new Map<Slot, THREE.BufferGeometry[]>();

  add(slot: Slot, geometry: THREE.BufferGeometry): void {
    const flat = geometry.index ? geometry.toNonIndexed() : geometry;
    this.parts.set(slot, [...(this.parts.get(slot) ?? []), flat]);
  }

  box(slot: Slot, [w, h, d]: Triple, [x, y, z]: Triple, tilt = 0): void {
    const g = new RoundedBoxGeometry(w, h, d, 1, Math.min(w, h, d) * 0.3);
    this.add(slot, g.rotateZ(tilt).translate(x, y, z));
  }

  /** Straight tube between two points. */
  tube(slot: Slot, radius: number, from: Triple, to: Triple): void {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const g = new THREE.CylinderGeometry(radius, radius, a.distanceTo(b), 10);
    const turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    this.add(slot, g.applyQuaternion(turn).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2));
  }

  ball(slot: Slot, radius: number, [x, y, z]: Triple, [sx, sy, sz]: Triple = [1, 1, 1]): void {
    this.add(slot, new THREE.SphereGeometry(radius, 14, 9).scale(sx, sy, sz).translate(x, y, z));
  }

  merged(): [Slot, THREE.BufferGeometry][] {
    return [...this.parts].map(([slot, list]) => [slot, mergeGeometries(list)]);
  }
}

const SIDES = [-1, 1] as const;
type Builder = (bin: PartBin, plan: BodyPlan) => void;

const tail = (p: BodyPlan): readonly [x: number, top: number] => [p.shell[0]?.[0] ?? -2, p.shell[1]?.[3] ?? 1.2];
const nose = (p: BodyPlan): number => p.shell[p.shell.length - 1]?.[0] ?? 2;
const roof = (p: BodyPlan): number => p.cabin[p.cabin.length - 1]?.[0] ?? 1.6;

function wing(bin: PartBin, plan: BodyPlan, height: number, span: number): void {
  const [x, top] = tail(plan);
  for (const s of SIDES) {
    bin.box('trim', [0.3, height, 0.08], [x + 0.32, top + height / 2 - 0.08, s * span * 0.3], 0.2);
    bin.box('accent', [0.62, 0.3, 0.07], [x + 0.2, top + height, s * span * 0.5]);
  }
  bin.box('paint', [0.52, 0.09, span], [x + 0.2, top + height, 0], 0.14);
}

const EXTRAS: Record<Extra, Builder> = {
  wing: (bin, plan) => wing(bin, plan, 0.3, 2),
  bigWing: (bin, plan) => wing(bin, plan, 0.52, 2.24),
  ducktail(bin, plan) {
    const [x, top] = tail(plan);
    bin.box('accent', [0.42, 0.13, 1.9], [x + 0.16, top + 0.04, 0], -0.35);
  },
  blower(bin) {
    bin.box('trim', [0.72, 0.2, 0.62], [1.18, 1.24, 0]);
    bin.box('chrome', [0.56, 0.22, 0.46], [1.18, 1.42, 0]);
    for (const s of SIDES) bin.tube('trim', 0.12, [1.0, 1.6, s * 0.11], [1.46, 1.6, s * 0.11]);
    for (const s of SIDES) for (const k of [0, 1, 2]) bin.tube('chrome', 0.05, [0.96 + k * 0.2, 1.24, s * 0.3], [0.9 + k * 0.2, 1.3, s * 0.56]);
  },
  bullbar(bin, plan) {
    const x = nose(plan) + 0.24;
    const [y] = plan.lights;
    for (const h of [-0.24, 0.16]) bin.tube('chrome', 0.06, [x, y + h, -0.72], [x, y + h, 0.72]);
    for (const s of SIDES) bin.tube('chrome', 0.06, [x, y - 0.36, s * 0.38], [x, y + 0.3, s * 0.38]);
    bin.box('trim', [0.2, 0.2, 1.7], [x - 0.14, y - 0.4, 0]);
  },
  roofRack(bin, plan) {
    const y = roof(plan) + 0.16;
    for (const s of SIDES) bin.tube('trim', 0.05, [0.2, y, s * 0.72], [-1.45, y, s * 0.72]);
    for (const x of [0.2, -0.2, -0.62, -1.04, -1.45]) bin.tube('trim', 0.04, [x, y, -0.72], [x, y, 0.72]);
    bin.box('accent', [0.6, 0.3, 0.62], [-1.05, y + 0.18, -0.3]);
    bin.box('chrome', [0.42, 0.24, 0.44], [-1.02, y + 0.15, 0.38]);
  },
  lightBar(bin, plan) {
    const y = roof(plan) + 0.12;
    bin.box('trim', [0.16, 0.2, 1.36], [0.36, y, 0]);
    for (const z of [-0.5, -0.17, 0.17, 0.5]) bin.ball('headlight', 0.12, [0.45, y, z], [0.5, 1, 1]);
  },
  spareWheel(bin, plan) {
    const [x, top] = tail(plan);
    const wheel = new THREE.TorusGeometry(0.34, 0.15, 10, 22).rotateY(Math.PI / 2);
    bin.add('trim', wheel.translate(x - 0.22, top - 0.12, 0));
    bin.ball('chrome', 0.2, [x - 0.24, top - 0.12, 0], [0.5, 1, 1]);
  },
  underglow(bin) {
    for (const s of SIDES) bin.box('accent', [2.1, 0.07, 0.07], [0, 0.24, s * 1.0]);
    bin.box('accent', [0.07, 0.07, 1.2], [2.0, 0.34, 0]);
  },
  rallyLights(bin, plan) {
    const x = nose(plan) - 0.06;
    for (const z of [-0.48, -0.16, 0.16, 0.48]) {
      bin.tube('trim', 0.16, [x - 0.02, 1.06, z], [x + 0.12, 1.06, z]);
      bin.ball('headlight', 0.14, [x + 0.12, 1.06, z], [0.4, 1, 1]);
    }
    bin.box('trim', [0.36, 0.2, 0.4], [-0.45, roof(plan) + 0.1, 0]);
  },
  flag(bin, plan) {
    const [x, top] = tail(plan);
    bin.tube('chrome', 0.035, [x + 0.25, top - 0.1, 0.6], [x + 0.1, top + 1.5, 0.6]);
    bin.box('trim', [0.82, 0.5, 0.04], [x - 0.3, top + 1.22, 0.6], -0.08);
    bin.ball('livery', 0.12, [x - 0.3, top + 1.24, 0.6], [1, 1, 0.45]);
  },
  rollBars(bin, plan) {
    const y = roof(plan) + 0.1;
    for (const s of SIDES) {
      bin.tube('accent', 0.07, [0.86, 1.15, s * 0.84], [0.2, y, s * 0.76]);
      bin.tube('accent', 0.07, [0.2, y, s * 0.76], [-0.72, y, s * 0.76]);
      bin.tube('accent', 0.07, [-0.72, y, s * 0.76], [-1.45, 1.25, s * 0.8]);
    }
    for (const x of [0.2, -0.72]) bin.tube('accent', 0.07, [x, y, -0.76], [x, y, 0.76]);
  },
  ears(bin, plan) {
    const y = roof(plan) - 0.04;
    for (const s of SIDES) {
      bin.add('paint', new THREE.ConeGeometry(0.26, 0.5, 18).scale(0.6, 1, 1).rotateX(s * 0.25).translate(-0.3, y + 0.16, s * 0.46));
      bin.add('accent', new THREE.ConeGeometry(0.15, 0.32, 16).scale(0.6, 1, 1).rotateX(s * 0.25).translate(-0.2, y + 0.12, s * 0.46));
    }
    bin.ball('accent', 0.14, [-1.86, 1.12, 0]);
  },
  ram(bin, plan) {
    const x = nose(plan) + 0.16;
    bin.box('chrome', [0.24, 0.34, 1.9], [x, 0.62, 0]);
    for (const z of [-0.75, -0.38, 0, 0.38, 0.75]) bin.add('chrome', new THREE.ConeGeometry(0.11, 0.42, 10).rotateZ(-Math.PI / 2).translate(x + 0.3, 0.64, z));
  },
  antenna(bin, plan) {
    const [x, top] = tail(plan);
    bin.tube('trim', 0.025, [x + 0.3, top - 0.1, -0.84], [x - 0.05, top + 1.5, -0.84]);
    bin.ball('taillight', 0.07, [x - 0.05, top + 1.5, -0.84]);
  },
  jerryCans(bin, plan) {
    const [x, top] = tail(plan);
    for (const s of SIDES) {
      bin.box('paint', [0.24, 0.56, 0.46], [x - 0.24, top - 0.22, s * 0.42]);
      bin.box('accent', [0.27, 0.07, 0.49], [x - 0.24, top - 0.22, s * 0.42]);
    }
  },
  turret(bin, plan) {
    const y = roof(plan);
    bin.add('paint', new THREE.CylinderGeometry(0.46, 0.54, 0.26, 24).translate(-0.7, y + 0.13, 0));
    bin.ball('paint', 0.36, [-0.7, y + 0.26, 0], [1, 0.75, 1]);
    bin.tube('trim', 0.09, [-0.5, y + 0.34, 0], [0.55, y + 0.4, 0]);
    bin.tube('trim', 0.13, [0.45, y + 0.395, 0], [0.66, y + 0.41, 0]);
  },
};

/** Fenders, lights, bumpers, mirrors, exhausts and the parts unique to this car. */
export function addDetails(bin: PartBin, plan: BodyPlan, spec: CarSpec): void {
  const front = nose(plan);
  const [rear, rearTop] = tail(plan);
  const [lightY, spread, size] = plan.lights;
  const well = plan.wheel + 0.09;
  for (const s of SIDES) {
    for (const x of plan.axles) {
      const inner = plan.track - plan.tread / 2;
      bin.add('trim', new THREE.CylinderGeometry(well, well, 0.3, 26).rotateX(Math.PI / 2).translate(x, plan.wheel, s * (inner + 0.06)));
      const flare = new THREE.TorusGeometry(well + 0.03, 0.09, 8, 20, Math.PI).scale(1, 1, 2.5);
      bin.add(spec.kind === 'heavy' || spec.kind === 'buggy' ? 'trim' : 'paint', flare.translate(x, plan.wheel, s * (plan.track + 0.02)));
    }
    bin.ball('chrome', size * 1.18, [front - 0.02, lightY, s * spread], [0.75, 1, 1.15]);
    bin.ball('headlight', size, [front + 0.06, lightY, s * spread], [0.7, 1, 1.15]);
    bin.box('taillight', [0.12, 0.16, 0.46], [rear - 0.1, rearTop - 0.3, s * 0.58]);
    bin.box('paint', [0.2, 0.17, 0.26], [(plan.cabin[1]?.[1] ?? 0.5) - 0.1, (plan.cabin[1]?.[0] ?? 1.3) + 0.04, s * ((plan.cabin[1]?.[3] ?? 0.9) + 0.07)]);
    bin.box('trim', [plan.axles[1] - plan.axles[0] - well * 2, 0.14, 0.2], [(plan.axles[0] + plan.axles[1]) / 2, (plan.shell[3]?.[2] ?? 0.3) + 0.08, s * 1.04]);
    bin.tube('chrome', 0.1, [rear + 0.1, 0.46, s * 0.4], [rear - 0.26, 0.46, s * 0.4]);
    bin.tube('trim', 0.07, [rear, 0.46, s * 0.4], [rear - 0.27, 0.46, s * 0.4]);
  }
  bin.box('trim', [0.14, 0.2, spread * 1.1], [front + 0.07, lightY - 0.06, 0]);
  for (const k of [-0.05, 0.03]) bin.box('chrome', [0.16, 0.025, spread], [front + 0.075, lightY - 0.04 + k, 0]);
  bin.box('trim', [0.3, 0.16, 1.7], [front - 0.02, (plan.shell[7]?.[2] ?? 0.4) + 0.02, 0]);
  bin.box('trim', [0.24, 0.2, 1.7], [rear - 0.04, (plan.shell[0]?.[2] ?? 0.4) + 0.06, 0]);
  spec.extras.forEach((extra) => EXTRAS[extra](bin, plan));
}
