import * as THREE from 'three';
import { clamp, damp } from '../core/math';
import { touchMode } from '../core/input';
import { camera } from '../core/renderer';
import { isBoosting, type Racer } from '../core/types';
import type { Look } from '../garage/profile';
import { lift } from '../maps/stunts';
import { COOLDOWN, isComet } from '../weapons/abilities';
import { POPS, SPIN_TIME } from '../weapons/damage';
import { createComet, type Comet } from './comet';
import { createExhaust, type Exhaust } from './exhaust';
import { carKit, sharpPaint, type CarKit, type Hub, type Mark } from './library';
import { carPaint, contactShadow, glowing, stickerMaterial, underglow } from './materials';
import { moveParts, takeApart } from './crash';
import { MOVES, calm, swing, type Sway } from './moves';
import type { CarSpec } from './specs';
import type { Wreck } from './wreck';

interface Wheel { turn: THREE.Group; spin: THREE.Group; radius: number; steers: boolean }
export interface CarModel {
  root: THREE.Group;
  body: THREE.Group; // leans in corners
  wheels: readonly Wheel[];
  moving: readonly { name: string; part: THREE.Group }[];
  detail: { near: THREE.Object3D[]; far: THREE.Object3D[] };
  smoking: readonly Mark[]; // tyres that smoke in a drift
  exhaust: Exhaust;
  bubble: THREE.Mesh; // visible while the shield is on
  comet: Comet | null; // its nose can burn
  sway: Sway;
  ground: readonly THREE.Object3D[]; // shadow and light patches that stay on the road
  fixed: ReadonlySet<THREE.Object3D>; // what belongs to the body; everything else only sits on it
  paint: THREE.MeshStandardMaterial;
  wreck: Wreck | null; // its parts while they fly around
  belly: number; // metres it sinks without wheels
  sunk: number;
  burning: number; // seconds since it has blown up
  pitch: number;
  power: number; // smoothed exhaust power
  lastSpeed: number;
  dispose: () => void;
}

const FAR = 24; // metres from the camera after which the light version is enough
const bubbleShape = new THREE.SphereGeometry(1, 20, 14).scale(3.3, 1.9, 2.2);
const bubbleMaterial = new THREE.MeshStandardMaterial({ color: '#58b8ff', emissive: '#2f8dff', emissiveIntensity: 0.6, transparent: true, opacity: 0.32, roughness: 0.1, depthWrite: false });

/** Near and far copies of a node in one group; shapes are shared, only the paint is the car's own. */
function dress(kit: CarKit, name: string, paint: THREE.Material, detail: CarModel['detail']): THREE.Group {
  const group = new THREE.Group();
  for (const [node, list] of [[name, detail.near], [`${name}_far`, detail.far]] as const) {
    const copy = kit.nodes.get(node)?.clone(true);
    if (!copy) continue;
    copy.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const glows = (o.material as THREE.Material).name === 'glow' || o.material === glowing;
      o.material = glows ? glowing : paint;
      o.castShadow = o.receiveShadow = !glows;
      if (!glows) list.push(o);
    });
    group.add(copy);
  }
  return group;
}

/** The model holds left wheels only. Order matters: seat, steering, mirror, camber, spin. */
function mountWheel(kit: CarKit, { kind, at, r, steer, camber }: Hub, side: 1 | -1, paint: THREE.Material, detail: CarModel['detail']): Wheel {
  const turn = new THREE.Group();
  const mirror = new THREE.Group();
  const spin = Object.assign(new THREE.Group(), { name: 'spin' });
  turn.position.set(at[0], at[1], at[2] * side);
  mirror.scale.z = side;
  mirror.rotation.x = camber * side;
  spin.add(dress(kit, kind, paint, detail));
  mirror.add(spin);
  turn.add(mirror);
  return { turn, spin, radius: r, steers: steer };
}

function putStickers(kit: CarKit, look: Look, body: THREE.Group): void {
  const spots = { sticker_hood: look.hood, sticker_left: look.doors, sticker_right: look.doors };
  for (const [name, id] of Object.entries(spots)) {
    const patch = id && kit.nodes.get(name)?.clone();
    if (!(patch instanceof THREE.Mesh)) continue;
    patch.material = stickerMaterial(id as NonNullable<typeof id>, name === 'sticker_hood');
    patch.renderOrder = 1;
    body.add(patch);
  }
}

/** `closeUp` loads sharper paint for the player's car and the garage. A phone screen is too small to show the difference. */
export function createModel(spec: CarSpec, look: Look = {}, closeUp = false): CarModel {
  const kit = carKit(spec);
  const paint = carPaint(kit, spec.color, look.paint);
  if (closeUp && !touchMode) void sharpPaint(spec).then((map) => (paint.map = map));
  const detail: CarModel['detail'] = { near: [], far: [] };
  const root = new THREE.Group();
  const body = dress(kit, 'body', paint, detail);
  const moving = Object.entries(kit.pivots).map(([name, at]) => {
    const part = dress(kit, name, paint, detail);
    part.position.set(...at);
    body.add(part);
    return { name, part };
  });
  const wheels = kit.hubs.flatMap((hub) => ([1, -1] as const).map((side) => mountWheel(kit, hub, side, paint, detail)));
  const marks = (kind: string): Mark[] => Object.entries(kit.marks).filter(([name]) => name.startsWith(kind)).map(([, mark]) => mark);
  const exhaust = createExhaust(marks('flame'), spec.flame);
  putStickers(kit, look, body);
  body.add(exhaust.group);
  const bubble = new THREE.Mesh(bubbleShape, bubbleMaterial);
  bubble.position.y = 0.95;
  bubble.visible = false;
  const ground = [contactShadow(), ...(kit.marks.underglow ? [underglow('#19e6dc')] : [])];
  const comet = spec.action === 'turbo' ? createComet() : null;
  if (comet) body.add(comet.root);
  root.rotation.order = 'YXZ';
  root.add(body, ...wheels.map((w) => w.turn), ...ground, bubble);
  detail.far.forEach((o) => (o.visible = false));
  const dispose = (): void => {
    paint.dispose();
    exhaust.dispose();
    comet?.dispose();
  };
  return { root, body, wheels, moving, detail, smoking: marks('smoke'), exhaust, bubble, comet, sway: calm(), ground, fixed: new Set(body.children), paint, wreck: null, belly: 0, sunk: 0, burning: 0, pitch: 0, power: 0, lastSpeed: 0, dispose };
}

function chooseDetail({ root, detail }: CarModel): void {
  const far = root.position.distanceTo(camera.position) > FAR;
  if (detail.far[0]?.visible === far) return;
  detail.near.forEach((o) => (o.visible = !far));
  detail.far.forEach((o) => (o.visible = far));
}

/** Swinging, waving and turning parts. `push` and `turn` are -1..1. */
export function animateParts(model: CarModel, speed: number, push: number, turn: number, dt: number): void {
  swing(model.sway, push, turn, dt);
  for (const { name, part } of model.moving) MOVES[name]?.(part, model.sway, speed, dt);
}

/** A pancake is low and wide; it springs back and swings a little. */
function squeezed(flat: number): [number, number, number] {
  if (flat <= 0) return [1, 1, 1];
  const back = clamp(1 - flat / POPS, 0, 1);
  const high = back ? 0.15 + 0.85 * (1 + Math.sin(back * Math.PI * 2.5) * 0.45 * (1 - back)) * Math.min(1, back * 3) : 0.15;
  const wide = 1 + (1 - Math.min(1, high)) * 0.3;
  return [wide, high, wide];
}

/** Moves the model to the car and adds life: spinning wheels, steering, body lean, exhaust flames. */
export function animateModel(car: Racer, model: CarModel, dt: number): void {
  takeApart(car, model);
  model.root.position.set(car.x, car.y + 0.02, car.z);
  // Nose up on a ramp, slowly down while falling.
  model.pitch += (Math.atan2(car.vy, Math.max(12, Math.abs(car.speed))) * (car.air ? 0.7 : 1) - model.pitch) * damp(car.air ? 5 : 14, dt);
  model.ground.forEach((o) => (o.visible = !car.air));
  chooseDetail(model);
  // A knocked-out car makes two full turns and slows down towards the end.
  const spun = car.stun / SPIN_TIME;
  model.root.rotation.set(0, car.heading + spun * spun * Math.PI * 4, model.pitch);
  lift(model.root, car.progress, car.route);
  model.root.scale.set(...squeezed(car.flat));
  model.root.visible = car.out ? !!model.wreck : (car.flat > 0 || car.stun > 0 || car.immune <= 0 || car.ram > 0 || Math.sin(car.immune * 34) > -0.5); // blinks while it cannot be hit
  model.bubble.visible = car.shield > 0 && (car.shield > 2 || Math.sin(car.shield * 20) > 0);
  const push = dt > 0 ? clamp((car.speed - model.lastSpeed) / dt / 40, -1, 1) : 0;
  model.lastSpeed = car.speed;
  const lean = car.steer * clamp(car.speed / 40, 0, 1);
  model.body.rotation.x += (-lean * 0.09 - model.body.rotation.x) * damp(8, dt);
  model.body.position.y = car.jolt > 0 ? Math.abs(Math.sin(car.jolt * 21)) * car.jolt * 0.6 : 0;
  if (car.jolt > 0) model.body.rotation.x += Math.sin(car.jolt * 38) * car.jolt * 0.22;
  model.body.rotation.z += (push * 0.045 - model.body.rotation.z) * damp(7, dt);
  model.sway.toss = car.spec.action === 'mine' ? clamp(car.cooldown / COOLDOWN, 0, 1) : 0;
  if (!model.wreck) animateParts(model, car.speed, push, lean, dt);
  for (const { turn, spin, radius, steers } of model.wheels) {
    if (model.wreck) break; // they roll away on their own
    spin.rotateZ((-car.speed * dt) / radius);
    if (steers) turn.rotation.y = -car.steer * 0.36;
  }
  const wanted = isBoosting(car) ? 1 : car.throttle > 0 && car.speed > 3 ? 0.36 : 0;
  model.power += (wanted - model.power) * damp(9, dt);
  model.exhaust.set(model.power);
  model.comet?.burn(isComet(car), performance.now() / 1000);
  moveParts(car, model, dt);
}
