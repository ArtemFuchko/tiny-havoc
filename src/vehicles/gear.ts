import * as THREE from 'three';
import type { BodyPlan } from './bodies';
import { SIDES, noseX, tailX, type PartBin } from './parts';
import type { CarSpec, Gear } from './specs';

type Builder = (bin: PartBin, plan: BodyPlan, spec: CarSpec) => void;
const roofTop = (p: BodyPlan, lift: number): number => p.cabin.roof[3] + lift + 0.06;
const roofMiddle = (p: BodyPlan): number => (p.cabin.roof[0] + p.cabin.roof[1]) / 2;
const deckTop = (p: BodyPlan, lift: number): number => (p.shell[1]?.[4] ?? 1.2) + lift;

/** Visible weapons: a look at the car tells what its buttons do. */
export const GEAR: Record<Gear, Builder> = {
  // Speedster: jet engine on the boot and oil drums at the back
  turbine(bin, plan, { lift }) {
    const x = tailX(plan) + 0.5;
    const y = deckTop(plan, lift) + 0.34;
    bin.tube('chrome', 0.34, [x + 0.62, y, 0], [x - 0.5, y, 0], 0.29, 14);
    bin.tube('trim', 0.24, [x - 0.3, y, 0], [x - 0.56, y, 0], 0.25, 14);
    bin.add('taillight', new THREE.CylinderGeometry(0.19, 0.19, 0.04, 14).rotateZ(Math.PI / 2).translate(x - 0.57, y, 0));
    for (const k of [0.35, 0, -0.3]) bin.add('trim', new THREE.TorusGeometry(0.34, 0.035, 5, 16).rotateY(Math.PI / 2).translate(x + k, y, 0));
    for (const s of SIDES) bin.tube('accent', 0.17, [tailX(plan) - 0.02, 0.86 + lift, s * 1.02], [tailX(plan) + 0.62, 0.86 + lift, s * 1.02], 0.17, 10);
  },
  // Nightrider: two glowing plasma barrels
  plasmaGun(bin, _plan, { lift }) {
    for (const s of SIDES) {
      bin.box('trim', [1.1, 0.2, 0.24], [0.9, 0.98 + lift, s * 0.6]);
      bin.tube('trim', 0.1, [1.3, 0.98 + lift, s * 0.6], [2.1, 0.9 + lift, s * 0.6], 0.08);
      for (const k of [1.5, 1.72, 1.94]) bin.add('accent', new THREE.TorusGeometry(0.13, 0.035, 5, 12).rotateY(Math.PI / 2).translate(k, 0.96 - (k - 1.5) * 0.09 + lift, s * 0.6));
    }
  },
  // Rebel: harpoon on the roof, spike launchers on the hood
  harpoon(bin, plan, { lift }) {
    const y = roofTop(plan, lift);
    const x = roofMiddle(plan);
    bin.box('trim', [0.7, 0.2, 0.44], [x, y + 0.08, 0]);
    bin.tube('chrome', 0.06, [x - 0.5, y + 0.27, 0], [x + 0.9, y + 0.27, 0]);
    bin.add('accent', new THREE.ConeGeometry(0.17, 0.5, 5).rotateZ(-Math.PI / 2).translate(x + 1.1, y + 0.27, 0));
    bin.add('trim', new THREE.CylinderGeometry(0.2, 0.2, 0.36, 12).rotateX(Math.PI / 2).translate(x - 0.3, y + 0.3, 0));
    for (const z of [-0.3, 0, 0.3]) bin.add('chrome', new THREE.ConeGeometry(0.08, 0.7, 6).rotateZ(-Math.PI / 2).translate(noseX(plan) + 0.1, 0.72 + lift, z));
  },
  // Drifter: spare tyres on the roof rack, ready to roll
  tyreRack(bin, plan, { lift }) {
    const y = roofTop(plan, lift);
    const x = roofMiddle(plan) - 0.15;
    for (const s of SIDES) bin.tube('trim', 0.045, [x - 0.6, y + 0.1, s * 0.5], [x + 0.55, y + 0.1, s * 0.5]);
    bin.add('rubber', new THREE.TorusGeometry(0.36, 0.17, 7, 16).rotateX(Math.PI / 2).translate(x - 0.12, y + 0.26, 0));
    bin.add('rubber', new THREE.TorusGeometry(0.36, 0.17, 7, 16).rotateX(Math.PI / 2).translate(x - 0.08, y + 0.56, 0.03));
    bin.add('accent', new THREE.CylinderGeometry(0.2, 0.2, 0.2, 8).translate(x - 0.08, y + 0.56, 0.03));
  },
  // Cute: two heart cannons on the front fenders, the hood stays free for a sticker
  heartGun(bin, _plan, { lift }) {
    const y = 1.24 + lift;
    for (const s of SIDES) {
      bin.tube('accent', 0.13, [0.95, y, s * 0.78], [1.72, y, s * 0.78], 0.2, 12);
      bin.tube('trim', 0.15, [1.68, y, s * 0.78], [1.74, y, s * 0.78], 0.15, 12);
      bin.box('paint', [0.4, 0.22, 0.32], [1.05, y - 0.12, s * 0.78]);
    }
  },
  // Pirate: a big gun over the hood and broadside barrels in the doors
  cannons(bin, plan, { lift }) {
    const y = roofTop(plan, lift);
    const x = roofMiddle(plan);
    bin.box('trim', [0.5, 0.22, 0.56], [x, y + 0.08, 0]);
    bin.tube('trim', 0.25, [x - 0.4, y + 0.34, 0], [x + 0.95, y + 0.4, 0], 0.19, 12);
    for (const k of [-0.2, 0.3, 0.88]) bin.add('chrome', new THREE.TorusGeometry(0.23, 0.045, 5, 14).rotateY(Math.PI / 2).translate(x + k, y + 0.36, 0));
    for (const s of SIDES) for (const k of [-0.36, 0.24]) {
      bin.tube('trim', 0.14, [k, 0.62 + lift, s * 0.85], [k, 0.62 + lift, s * 1.24], 0.13, 10);
      bin.add('chrome', new THREE.TorusGeometry(0.14, 0.035, 5, 12).translate(k, 0.62 + lift, s * 1.22));
    }
  },
  // Military: two rocket pods and a radio mast for air support
  rocketPods(bin, plan, { lift }) {
    const y = roofTop(plan, lift) + 0.16;
    const x = roofMiddle(plan);
    for (const s of SIDES) {
      bin.box('paint', [0.95, 0.42, 0.46], [x, y + 0.1, s * 0.46], 0, 0.95);
      for (const dy of [0, 0.2]) for (const dz of [-0.11, 0.11]) bin.add('taillight', new THREE.ConeGeometry(0.085, 0.24, 8).rotateZ(-Math.PI / 2).translate(x + 0.52, y + dy, s * 0.46 + dz));
    }
    bin.tube('trim', 0.025, [tailX(plan) + 0.5, deckTop(plan, lift), -0.7], [tailX(plan) + 0.2, y + 1.3, -0.7]);
  },
  // Tank: battering ram in front, mines on the tail
  ram(bin, plan, { lift }) {
    const x = noseX(plan) + 0.4;
    bin.box('chrome', [0.34, 0.74, 2.3], [x, 0.74 + lift, 0], -0.16, 0.7);
    bin.box('trim', [0.5, 0.2, 1.4], [x - 0.3, 0.7 + lift, 0]);
    for (const z of [-0.8, -0.27, 0.27, 0.8]) bin.add('trim', new THREE.ConeGeometry(0.17, 0.42, 6).rotateZ(-Math.PI / 2).translate(x + 0.3, 0.72 + lift, z));
    for (const s of SIDES) bin.add('taillight', new THREE.SphereGeometry(0.26, 10, 7).translate(tailX(plan) - 0.2, 0.62 + lift, s * 0.66));
  },
};
