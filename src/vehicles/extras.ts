import * as THREE from 'three';
import type { BodyPlan } from './bodies';
import { SIDES, halfWidth, noseX, tailX, type PartBin } from './parts';
import type { CarSpec, Extra } from './specs';

type Builder = (bin: PartBin, plan: BodyPlan, spec: CarSpec) => void;

const deck = (p: BodyPlan, lift: number): number => (p.shell[1]?.[4] ?? 1.2) + lift;
const roofY = (p: BodyPlan, lift: number): number => p.cabin.roof[3] + lift + 0.05;
const roofX = (p: BodyPlan): number => (p.cabin.roof[0] + p.cabin.roof[1]) / 2;
const hoodY = (p: BodyPlan, lift: number): number => (p.shell[5]?.[4] ?? 1) + lift;
const spike = (bin: PartBin, slot: 'chrome' | 'accent', x: number, y: number, z: number, h: number, lean = 0): void =>
  bin.add(slot, new THREE.ConeGeometry(0.11, h, 6).translate(0, h / 2, 0).rotateX(lean).translate(x, y, z));

/** Parts that make each car recognisable. */
export const EXTRAS: Record<Extra, Builder> = {
  wing(bin, plan, { lift }) {
    const x = tailX(plan) + 0.22;
    const y = deck(plan, lift);
    for (const s of SIDES) {
      bin.box('trim', [0.34, 0.5, 0.09], [x + 0.08, y + 0.2, s * 0.56], 0.28);
      bin.box('wing', [0.66, 0.3, 0.08], [x - 0.06, y + 0.5, s * 1.1]);
      bin.box('accent', [0.44, 0.075, 0.24], [x - 0.06, y + 0.492, s * 0.93], 0.12);
    }
    bin.box('wing', [0.5, 0.08, 2.16], [x - 0.06, y + 0.47, 0], 0.12);
  },
  ducktail(bin, plan, { lift }) {
    const x = tailX(plan) + 0.18;
    const y = deck(plan, lift);
    for (const s of SIDES) bin.box('trim', [0.26, 0.16, 0.12], [x + 0.06, y + 0.04, s * 0.72]);
    bin.box('wing', [0.42, 0.09, 1.96], [x - 0.02, y + 0.15, 0], 0.2);
  },
  scoop(bin, plan, { lift }) {
    const x = 1.28;
    bin.box('trim', [0.74, 0.17, 0.62], [x, hoodY(plan, lift) + 0.11, 0], -0.05, 0.8);
    bin.box('chrome', [0.03, 0.07, 0.44], [x + 0.36, hoodY(plan, lift) + 0.1, 0]);
  },
  roofLights(bin, plan, { lift, kind }) {
    const x = plan.cabin.roof[0] - 0.06;
    const y = roofY(plan, lift) + (kind === 'jeep' ? 0.16 : 0.14);
    bin.box('trim', [0.14, 0.09, 1.16], [x - 0.06, y - 0.1, 0]);
    for (const z of [-0.4, 0, 0.4]) {
      bin.tube('trim', 0.18, [x - 0.14, y + 0.04, z], [x + 0.06, y + 0.04, z], 0.19, 12);
      bin.tube('headlight', 0.145, [x + 0.04, y + 0.04, z], [x + 0.085, y + 0.04, z], 0.13, 12);
    }
  },
  roofScoop(bin, plan, { lift }) {
    bin.box('accent', [0.62, 0.2, 0.5], [roofX(plan) + 0.1, roofY(plan, lift) + 0.09, 0], 0, 0.72);
    bin.box('trim', [0.04, 0.1, 0.36], [roofX(plan) + 0.4, roofY(plan, lift) + 0.07, 0]);
  },
  roofHatch(bin, plan, { lift }) {
    bin.box('paint', [0.7, 0.14, 0.84], [roofX(plan), roofY(plan, lift) + 0.06, 0], 0, 0.84);
    bin.box('trim', [0.34, 0.06, 0.4], [roofX(plan), roofY(plan, lift) + 0.15, 0]);
  },
  chromeBumper(bin, plan, { lift }) {
    for (const [x, half] of [[noseX(plan) + 0.09, 1.0], [tailX(plan) - 0.09, 1.0]] as const) {
      bin.box('chrome', [0.16, 0.17, half * 2], [x, 0.54 + lift, 0]);
      for (const s of SIDES) bin.box('chrome', [0.3, 0.15, 0.1], [x - Math.sign(x) * 0.16, 0.54 + lift, s * half]);
    }
  },
  splitter(bin, plan, { lift }) {
    const x = noseX(plan);
    bin.box('trim', [0.5, 0.07, 2.06], [x - 0.02, 0.27 + lift, 0]);
    for (const s of SIDES) bin.box('trim', [0.34, 0.24, 0.05], [x - 0.02, 0.38 + lift, s * 1.0]);
  },
  plough(bin, plan, { lift }) {
    const x = noseX(plan) + 0.13;
    bin.box('trim', [0.34, 0.4, 2.14], [x, 0.44 + lift, 0], -0.3, 0.7);
    for (const z of [-0.8, -0.4, 0, 0.4, 0.8]) bin.box('chrome', [0.08, 0.36, 0.09], [x + 0.15, 0.44 + lift, z], -0.3);
  },
  spikes(bin, plan, { lift, livery }) {
    const slot = livery === 'rebel' ? 'accent' : 'chrome';
    for (const s of SIDES) {
      for (const x of [plan.wheels.front.x + 0.24, plan.wheels.front.x - 0.16]) spike(bin, slot, x, hoodY(plan, lift) - 0.07, s * (halfWidth(plan, x) - 0.2), 0.36, s * 0.35);
      spike(bin, slot, plan.wheels.rear.x, deck(plan, lift) - 0.06, s * 0.96, 0.34, s * 0.4);
    }
  },
  bow(bin, plan, { lift }) {
    const y = roofY(plan, lift) + 0.22;
    const x = roofX(plan);
    for (const s of SIDES) {
      bin.add('paint', new THREE.ConeGeometry(0.34, 0.66, 5).scale(0.62, 1, 1).rotateX(-s * (Math.PI / 2 - 0.25)).translate(x, y + 0.1, s * 0.36));
      bin.box('paint', [0.09, 0.4, 0.2], [x - 0.12, y - 0.06, s * 0.2]);
    }
    bin.add('accent', new THREE.IcosahedronGeometry(0.17, 0).translate(x, y + 0.03, 0));
  },
  fins(bin, plan, { lift }) {
    const x = tailX(plan) + 0.14;
    const y = deck(plan, lift);
    for (const s of SIDES) {
      const horn = new THREE.ConeGeometry(0.26, 0.95, 4).scale(1, 1, 0.3).rotateX(s * 0.42).translate(x - 0.05, y + 0.72, s * 1.16);
      bin.add('accent', horn);
      bin.add('trim', new THREE.ConeGeometry(0.19, 0.7, 4).scale(1, 1, 0.4).rotateX(s * 0.42).translate(x - 0.12, y + 0.66, s * 1.12));
    }
  },
  cage(bin, plan, { lift }) {
    const y = roofY(plan, lift) + 0.03;
    const [front, rear, half, base] = plan.cabin.base;
    const [roofFront, roofRear, roofHalf] = plan.cabin.roof;
    for (const s of SIDES) {
      bin.tube('trim', 0.06, [front + 0.06, base + lift, s * (half + 0.05)], [roofFront + 0.04, y, s * (roofHalf + 0.05)]);
      bin.tube('trim', 0.06, [roofFront + 0.04, y, s * (roofHalf + 0.05)], [roofRear, y, s * (roofHalf + 0.05)]);
      bin.tube('trim', 0.06, [roofRear, y, s * (roofHalf + 0.05)], [rear - 0.05, base + lift, s * (half + 0.05)]);
    }
    for (const x of [roofFront + 0.04, roofX(plan), roofRear]) bin.tube('trim', 0.06, [x, y, -roofHalf - 0.05], [x, y, roofHalf + 0.05]);
  },
  grilleBars(bin, plan, { lift }) {
    const x = noseX(plan) + 0.05;
    const { y, z, w } = plan.headlights;
    const reach = z - w / 2 - 0.1;
    for (let i = 0; i < 6; i++) bin.box('chrome', [0.05, 0.3, 0.055], [x, y + lift, -reach + (i / 5) * reach * 2]);
  },
  underglow(bin, plan, { lift }) {
    for (const s of SIDES) bin.box('accent', [1.7, 0.07, 0.08], [0, 0.2 + lift, s * 0.93]);
    bin.box('accent', [0.12, 0.08, 1.9], [noseX(plan) - 0.02, 0.27 + lift, 0]);
    bin.box('accent', [0.07, 0.05, 1.5], [tailX(plan) - 0.06, 0.6 + lift, 0]);
  },
  sidePods(bin, plan, { lift }) {
    const x = plan.wheels.rear.x + plan.wheels.rear.radius + 0.36;
    const half = halfWidth(plan, -0.4);
    for (const s of SIDES) {
      bin.box('paint', [0.86, 0.4, 0.26], [x - 0.06, 0.66 + lift, s * (half + 0.05)], 0, 0.7);
      bin.box('trim', [0.05, 0.28, 0.18], [x + 0.34, 0.66 + lift, s * (half + 0.06)]);
    }
  },
  spareWheel(bin, plan, { lift }) {
    const x = tailX(plan) - 0.2;
    bin.add('trim', new THREE.CylinderGeometry(0.5, 0.5, 0.32, 16).rotateZ(Math.PI / 2).translate(x, 1.12 + lift, 0));
    bin.add('chrome', new THREE.CylinderGeometry(0.25, 0.28, 0.35, 8).rotateZ(Math.PI / 2).translate(x - 0.01, 1.12 + lift, 0));
  },
};
