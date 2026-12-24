import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { clamp, damp } from '../core/math';
import { renderer } from '../core/renderer';
import type { Racer } from '../core/types';
import { BODIES, type BodyPlan } from './bodies';
import { paintLivery } from './livery';
import { PartBin, addDetails, type Slot } from './parts';
import { cabin, shell } from './shapes';
import type { CarSpec } from './specs';

export interface CarModel {
  root: THREE.Group;
  body: THREE.Group; // leans in corners
  wheels: readonly THREE.Group[]; // rear left, rear right, front left, front right
  flames: THREE.Group;
  wheelRadius: number;
  lastSpeed: number;
  dispose: () => void;
}

// Studio reflections for the car paint only; the map keeps its own lighting.
const pmrem = new THREE.PMREMGenerator(renderer);
const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
pmrem.dispose();

const standard = (color: string, roughness: number, metalness = 0, reflect = 0.5): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, envMap, envMapIntensity: reflect });
const lamp = (color: string, power: number): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: power, roughness: 0.3 });
const lacquer = (extra: THREE.MeshPhysicalMaterialParameters): THREE.MeshPhysicalMaterial =>
  new THREE.MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.08, envMap, envMapIntensity: 0.55, ...extra });

// The outdoor light is strong: darker base paint keeps the colours rich instead of pastel.
const DEEP = 0.5;
const deep = (color: string): THREE.Color => new THREE.Color(color).multiplyScalar(DEEP);

const SHARED = {
  glass: standard('#16242e', 0.06, 0.35, 1.5),
  trim: standard('#1b1e21', 0.6),
  chrome: standard('#d5dade', 0.18, 1, 1.1),
  headlight: lamp('#fff3cf', 0.9),
  taillight: lamp('#ff2a1c', 0.7),
  rubber: standard('#16181a', 0.88, 0, 0.2),
  flame: new THREE.MeshBasicMaterial({ color: '#ffb02e', transparent: true, opacity: 0.9 }),
  shadow: new THREE.MeshBasicMaterial({ color: '#18231c', transparent: true, opacity: 0.22, depthWrite: false }),
};

function createWheel(plan: BodyPlan, side: number, rim: THREE.Material): THREE.Group {
  const r = plan.wheel;
  const w = plan.tread / 2;
  // Rounded tyre profile spun around the axle.
  const profile = [[0.6, -0.9], [0.86, -1], [0.97, -0.78], [1, -0.4], [1, 0.4], [0.97, 0.78], [0.86, 1], [0.6, 0.9]];
  const tyre = new THREE.LatheGeometry(profile.map(([k, y]) => new THREE.Vector2(r * (k as number), w * (y as number))), 24).rotateX(Math.PI / 2);
  const wheel = new THREE.Group();
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material): void => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = material === SHARED.rubber;
    wheel.add(mesh);
  };
  add(tyre, SHARED.rubber);
  const bin = new PartBin();
  const face = side * w * 0.8;
  bin.add('trim', new THREE.CylinderGeometry(r * 0.62, r * 0.62, w * 1.2, 24).rotateX(Math.PI / 2));
  if (plan.wheel > 0.6) {
    // Chunky off-road tread.
    for (let i = 0; i < 16; i++) bin.add('trim', new THREE.BoxGeometry(0.12, 0.1, plan.tread * 0.96).translate(0, r, 0).rotateZ((i / 16) * Math.PI * 2));
  }
  bin.add('chrome', new THREE.TorusGeometry(r * 0.6, r * 0.07, 6, 22).translate(0, 0, face));
  bin.add('chrome', new THREE.CylinderGeometry(r * 0.17, r * 0.17, 0.08, 14).rotateX(Math.PI / 2).translate(0, 0, face));
  for (let i = 0; i < 5; i++) bin.add('chrome', new THREE.BoxGeometry(r * 0.17, r * 0.56, 0.06).translate(0, r * 0.31, face).rotateZ((i / 5) * Math.PI * 2));
  for (const [slot, geometry] of bin.merged()) add(geometry, slot === 'trim' ? SHARED.trim : rim);
  const hub = new THREE.Group();
  hub.add(wheel);
  return hub;
}

function createFlames(rear: number): THREE.Group {
  const flames = new THREE.Group();
  const cone = new THREE.ConeGeometry(0.17, 1.1, 12).rotateZ(Math.PI / 2).translate(-0.55, 0, 0);
  for (const z of [-0.4, 0.4]) {
    const flame = new THREE.Mesh(cone, SHARED.flame);
    flame.position.set(rear - 0.26, 0.46, z);
    flames.add(flame);
  }
  flames.visible = false;
  return flames;
}

/** Lights and chrome are too small to need shadows of their own. */
const SHADOW_SLOTS: readonly Slot[] = ['livery', 'paint', 'accent', 'trim'];

export function createModel(spec: CarSpec): CarModel {
  const plan = BODIES[spec.kind];
  const livery = paintLivery(spec);
  const glowing = spec.extras.includes('underglow');
  const own = {
    livery: lacquer({ map: livery, color: deep('#ffffff') }),
    paint: lacquer({ color: deep(spec.color) }),
    accent: lacquer({ color: deep(spec.accent), emissive: glowing ? spec.accent : '#000000', emissiveIntensity: glowing ? 1.1 : 0 }),
    rim: standard(spec.kind === 'buggy' || spec.kind === 'rally' || spec.kind === 'compact' ? spec.accent : '#d5dade', 0.25, 0.75, 1),
  };
  const slots: Record<Slot, THREE.Material> = { ...SHARED, ...own };

  const bin = new PartBin();
  bin.add('livery', shell(plan.shell, plan.square));
  const { glass, paint } = cabin(plan.cabin, plan.roofFrom);
  bin.add('glass', glass);
  bin.add('livery', paint);
  addDetails(bin, plan, spec);

  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  for (const [slot, geometry] of bin.merged()) {
    const mesh = new THREE.Mesh(geometry, slots[slot]);
    mesh.castShadow = SHADOW_SLOTS.includes(slot);
    mesh.receiveShadow = slot === 'livery' || slot === 'paint';
    body.add(mesh);
  }
  const flames = createFlames(plan.shell[0]?.[0] ?? -2);
  body.add(flames);

  const wheels = plan.axles.flatMap((x) => [-1, 1].map((side) => {
    const wheel = createWheel(plan, side, own.rim);
    wheel.position.set(x, plan.wheel, side * plan.track);
    root.add(wheel);
    return wheel;
  }));
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.8, 24).rotateX(-Math.PI / 2).scale(1.35, 1, 0.8), SHARED.shadow);
  shadow.position.y = 0.06;
  root.add(shadow);

  const dispose = (): void => {
    root.traverse((o) => o instanceof THREE.Mesh && (o.geometry as THREE.BufferGeometry).dispose());
    livery.dispose();
    Object.values(own).forEach((m) => m.dispose());
  };
  return { root, body, wheels, flames, wheelRadius: plan.wheel, lastSpeed: 0, dispose };
}

/** Moves the model to the car and adds life: spinning wheels, steering, body lean, boost flames. */
export function animateModel(car: Racer, dt: number): void {
  const { model } = car;
  model.root.position.set(car.x, 0.02, car.z);
  model.root.rotation.y = car.heading;
  const push = dt > 0 ? clamp((car.speed - model.lastSpeed) / dt / 40, -1, 1) : 0;
  model.lastSpeed = car.speed;
  const lean = car.steer * clamp(car.speed / 34, 0, 1);
  model.body.rotation.x += (-lean * 0.11 - model.body.rotation.x) * damp(9, dt);
  model.body.rotation.z += (push * 0.05 - model.body.rotation.z) * damp(7, dt);
  model.wheels.forEach((hub, i) => {
    hub.children[0]?.rotateZ((-car.speed * dt) / model.wheelRadius);
    if (i >= 2) hub.rotation.y = -car.steer * 0.42;
  });
  model.flames.visible = car.boosting;
  if (car.boosting) model.flames.children.forEach((f) => f.scale.set(0.8 + Math.random() * 0.6, 1, 1));
}
