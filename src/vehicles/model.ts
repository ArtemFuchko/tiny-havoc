import * as THREE from 'three';
import { clamp, damp } from '../core/math';
import type { Racer } from '../core/types';
import type { Look } from '../garage/profile';
import { BODIES } from './bodies';
import { createExhaust, type Exhaust } from './exhaust';
import { EXTRAS } from './extras';
import { hoodSticker, paintLivery } from './livery';
import { paintGrain } from './paintwork';
import { SHARED, lacquer, lamp } from './materials';
import { PartBin, addBasics, halfWidth, type Slot } from './parts';
import { cabin, shell } from './shapes';
import type { CarSpec } from './specs';
import { createWheel } from './wheels';

export interface CarModel {
  root: THREE.Group;
  body: THREE.Group; // leans in corners
  wheels: readonly { hub: THREE.Group; radius: number; steers: boolean }[];
  exhaust: Exhaust;
  power: number; // smoothed exhaust power
  lastSpeed: number;
  dispose: () => void;
}

/** Lights and chrome are too small to need shadows of their own. */
const SHADOW_SLOTS: readonly Slot[] = ['livery', 'paint', 'wing', 'trim'];
const contactShadow = new THREE.PlaneGeometry(6, 3.6).rotateX(-Math.PI / 2);

export function createModel(spec: CarSpec, look: Look = {}): CarModel {
  const plan = BODIES[spec.kind];
  const livery = paintLivery(spec, look);
  const base = look.paint ?? spec.color;
  const neon = spec.extras.includes('underglow');
  const own = {
    livery: lacquer({ map: livery }),
    paint: lacquer({ color: base, map: paintGrain }),
    accent: neon ? lamp(spec.accent, 1) : lacquer({ color: spec.accent, map: paintGrain }),
    wing: lacquer({ color: spec.wing === 'body' ? base : spec.wing, map: paintGrain }),
    headlight: lamp(spec.lights, 0.9),
  };
  const slots: Record<Slot, THREE.Material> = { ...SHARED, ...own };

  const bin = new PartBin();
  bin.add('livery', shell(plan.shell, spec.lift));
  const { frame, glass } = cabin(plan.cabin.base, plan.cabin.roof, spec.lift);
  bin.add('livery', frame);
  bin.add('glass', glass);
  addBasics(bin, plan, spec);
  // A hood sticker takes the place of the air scoop, otherwise nobody would see it.
  const covered = hoodSticker(spec, look) !== null;
  spec.extras.filter((extra) => extra !== 'scoop' || !covered).forEach((extra) => EXTRAS[extra](bin, plan, spec));

  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  for (const [slot, geometry] of bin.merged()) {
    const mesh = new THREE.Mesh(geometry, slots[slot]);
    mesh.castShadow = SHADOW_SLOTS.includes(slot);
    mesh.receiveShadow = slot === 'livery' || slot === 'paint';
    body.add(mesh);
  }
  const [tail, , bottom] = plan.shell[0] ?? [-2.2, 0.9, 0.5];
  const exhaust = createExhaust(tail - 0.22, bottom + spec.lift - 0.06, spec.flame);
  body.add(exhaust.group);

  const wheels = [plan.wheels.rear, plan.wheels.front].flatMap((axle, i) => [-1, 1].map((side) => {
    const hub = createWheel(axle, side);
    hub.position.set(axle.x, axle.radius, side * (halfWidth(plan, axle.x) + 0.04));
    root.add(hub);
    return { hub, radius: axle.radius, steers: i === 1 };
  }));
  const shadow = new THREE.Mesh(contactShadow, SHARED.shadow);
  shadow.position.y = 0.025;
  root.add(shadow);

  const dispose = (): void => {
    body.children.forEach((o) => o instanceof THREE.Mesh && (o.geometry as THREE.BufferGeometry).dispose());
    wheels.forEach(({ hub }) => hub.traverse((o) => o instanceof THREE.Mesh && (o.geometry as THREE.BufferGeometry).dispose()));
    livery.dispose();
    exhaust.dispose();
    Object.values(own).forEach((m) => m.dispose());
  };
  return { root, body, wheels, exhaust, power: 0, lastSpeed: 0, dispose };
}

/** Moves the model to the car and adds life: spinning wheels, steering, body lean, exhaust flames. */
export function animateModel(car: Racer, dt: number): void {
  const { model } = car;
  model.root.position.set(car.x, 0.02, car.z);
  model.root.rotation.y = car.heading;
  const push = dt > 0 ? clamp((car.speed - model.lastSpeed) / dt / 40, -1, 1) : 0;
  model.lastSpeed = car.speed;
  const lean = car.steer * clamp(car.speed / 40, 0, 1);
  model.body.rotation.x += (-lean * 0.09 - model.body.rotation.x) * damp(8, dt);
  model.body.rotation.z += (push * 0.045 - model.body.rotation.z) * damp(7, dt);
  for (const { hub, radius, steers } of model.wheels) {
    hub.children[0]?.rotateZ((-car.speed * dt) / radius);
    if (steers) hub.rotation.y = -car.steer * 0.36;
  }
  const wanted = car.boosting ? 1 : car.throttle > 0 && car.speed > 3 ? 0.36 : 0;
  model.power += (wanted - model.power) * damp(9, dt);
  model.exhaust.set(model.power);
}
