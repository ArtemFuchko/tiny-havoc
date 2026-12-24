import * as THREE from 'three';
import { clamp, damp } from '../core/math';
import { isBoosting, type Racer } from '../core/types';
import type { Look } from '../garage/profile';
import { BODIES } from './bodies';
import { createExhaust, type Exhaust } from './exhaust';
import { EXTRAS } from './extras';
import { GEAR } from './gear';
import { hoodSticker, paintLivery } from './livery';
import { paintGrain } from './paintwork';
import { SHARED, lacquer, lamp } from './materials';
import { PartBin, addBasics, halfWidth, type Slot } from './parts';
import { SPIN_TIME } from '../weapons/damage';
import { cabin, shell } from './shapes';
import type { CarSpec } from './specs';
import { createWheel } from './wheels';

export interface CarModel {
  root: THREE.Group;
  body: THREE.Group; // leans in corners
  wheels: readonly { hub: THREE.Group; radius: number; steers: boolean }[];
  exhaust: Exhaust;
  bubble: THREE.Mesh; // visible while the shield is on
  power: number; // smoothed exhaust power
  lastSpeed: number;
  dispose: () => void;
}

/** Lights and chrome are too small to need shadows of their own. */
const SHADOW_SLOTS: readonly Slot[] = ['livery', 'paint', 'wing', 'trim'];
const bubbleShape = new THREE.SphereGeometry(1, 20, 14).scale(3.3, 1.9, 2.1);
const bubbleMaterial = new THREE.MeshStandardMaterial({ color: '#58b8ff', emissive: '#2f8dff', emissiveIntensity: 0.6, transparent: true, opacity: 0.32, roughness: 0.1, depthWrite: false });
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
  GEAR[spec.gear](bin, plan, spec);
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
  const bubble = new THREE.Mesh(bubbleShape, bubbleMaterial);
  bubble.position.y = 0.9;
  bubble.visible = false;
  root.add(bubble);

  const dispose = (): void => {
    body.children.forEach((o) => o instanceof THREE.Mesh && (o.geometry as THREE.BufferGeometry).dispose());
    wheels.forEach(({ hub }) => hub.traverse((o) => o instanceof THREE.Mesh && (o.geometry as THREE.BufferGeometry).dispose()));
    livery.dispose();
    exhaust.dispose();
    Object.values(own).forEach((m) => m.dispose());
  };
  return { root, body, wheels, exhaust, bubble, power: 0, lastSpeed: 0, dispose };
}

/** Moves the model to the car and adds life: spinning wheels, steering, body lean, exhaust flames. */
export function animateModel(car: Racer, model: CarModel, dt: number): void {
  model.root.position.set(car.x, 0.02, car.z);
  // A knocked-out car makes two full turns and slows down towards the end.
  const spun = car.stun / SPIN_TIME;
  model.root.rotation.y = car.heading + spun * spun * Math.PI * 4;
  model.root.visible = car.stun > 0 || car.immune <= 0 || car.ram > 0 || Math.sin(car.immune * 34) > -0.5; // blinks while it cannot be hit
  model.bubble.visible = car.shield > 0 && (car.shield > 2 || Math.sin(car.shield * 20) > 0);
  const push = dt > 0 ? clamp((car.speed - model.lastSpeed) / dt / 40, -1, 1) : 0;
  model.lastSpeed = car.speed;
  const lean = car.steer * clamp(car.speed / 40, 0, 1);
  model.body.rotation.x += (-lean * 0.09 - model.body.rotation.x) * damp(8, dt);
  model.body.position.y = car.jolt > 0 ? Math.abs(Math.sin(car.jolt * 21)) * car.jolt * 0.6 : 0;
  if (car.jolt > 0) model.body.rotation.x += Math.sin(car.jolt * 38) * car.jolt * 0.22;
  model.body.rotation.z += (push * 0.045 - model.body.rotation.z) * damp(7, dt);
  for (const { hub, radius, steers } of model.wheels) {
    hub.children[0]?.rotateZ((-car.speed * dt) / radius);
    if (steers) hub.rotation.y = -car.steer * 0.36;
  }
  const wanted = isBoosting(car) ? 1 : car.throttle > 0 && car.speed > 3 ? 0.36 : 0;
  model.power += (wanted - model.power) * damp(9, dt);
  model.exhaust.set(model.power);
}
